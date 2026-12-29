---
title: I sent an empty logout request and got the admin password of the message broker
description: How a Django debug page hides most secrets, which one it missed, and how to check your own app
date: 2026-12-29
severity: Critical
tags: Cybersecurity, Penetration Testing, Django, Web Security, Infosec
cover: 0-header.png
cover_alt: Terminal drawing. An empty POST to the logout address returns a 500 error. Two settings are covered with stars and the broker address shows its password.
cover_caption: One of these three lines is a problem. AI image.
medium: https://bharadwajkasturi.medium.com/i-sent-an-empty-logout-request-and-got-the-admin-password-of-the-message-broker-00a423cc69a3
---

A logout button is the last thing anybody looks at. On an authorised test of a web application I sent its logout request with nothing inside. The server crashed, and the crash page contained a working administrator password for the message broker behind the app.

I can't name the application, so I rebuilt the bug on my own laptop with a small Django app and a real RabbitMQ broker. Every request, output and screenshot below comes from that demo. This post was written with AI help.

```
target    : one web app and its API, inside the written scope
sent      : a logout request with an empty body
got       : the framework's debug page, settings included
inside    : the broker's administrator password
severity  : Critical
status    : fixed, and I retested it
```

## Recon: let the app introduce itself

The front end was a JavaScript app that talked to a separate API. I wrote down the technology and listed the API addresses, because the API is where the decisions are made.

*Don't break in yet. Ask small, stupid questions and see how it behaves when it is confused.*

An address that did not exist gave me the first good answer. A normal API says "not found". This one returned Django's yellow debug page and listed every route it knew.

![Drawing of a hooded figure next to a chat. The app says 404, no such page, then lists every page it does have.](7-meme-recon.png)
*I asked for one wrong address and got the whole map. AI image.*

That page appears only when Django runs with `DEBUG = True`, a setting for a developer's own machine. From then on, any error was worth reading to the end.

## The question that found the bug

If a missing page says this much, what does a crash say?

To see one, I needed a request that the code did not expect. Login gets tested by everybody. Logout is short, dull code. It normally receives a token and throws it away.

*What does it throw away if I give it nothing?*

```
POST /api/logout/ HTTP/1.1
Host: 127.0.0.1:8101
Content-Length: 0

HTTP/1.1 500 Internal Server Error

KeyError at /api/logout/
'token'
```

![Screenshot of Django's debug page: KeyError at /api/logout/, 'token'.](2-crash.png)
*The code asked for a token, found none and fell over. No account was needed.*

![Drawn chat. Log me out, please. You forgot the token, I have crashed. Wait, take my settings with you.](1-meme-logout.png)
*The most generous goodbye I have had from an API. AI image.*

## What I got wrong first

My first write-up of this page said High. It gave away versions, file paths, internal addresses and settings. I also wrote that the passwords were hidden, because Django had replaced them with stars.

That was true for the settings I had looked at. Then I went back to the Settings list.

![Screenshot of the Settings list on the debug page. Several values are stars, and CELERY_BROKER_URL is shown in full inside a red box.](3-settings.png)
*AUTH_USER_MODEL, which is not a secret, is hidden. The broker address, which contains a password, is not. Red box added by me.*

## The trick: the filter reads names

Before Django prints its settings, it goes through them and covers the sensitive ones. It decides by the name of the setting, and the [Django documentation](https://docs.djangoproject.com/en/5.2/ref/settings/#debug) says so. In the version I used for the demo, these are the words it looks for:

```
API  AUTH  TOKEN  KEY  SECRET  PASS  SIGNATURE  HTTP_COOKIE
```

`MAIL_PASSWORD` contains `PASS`, so it gets stars. `CELERY_BROKER_URL` contains none of the words, so it is printed as it is. The password sits in the middle of the value, where the filter does not look:

```
amqp://admin:demo-broker-pass@127.0.0.1:5672//
       user  password
```

![Diagram: MAIL_PASSWORD matches PASS and is hidden, AUTH_USER_MODEL matches AUTH and is hidden, CELERY_BROKER_URL matches nothing and is shown in full.](4-filter.png)
*Any setting that holds a full connection address can slip through the same way. AI image.*

![Drawn chat at the door of the debug page. The filter asks for a name, finds no secret word in it and lets the setting in.](5-meme-filter.png)
*Technically, nobody lied. AI image.*

## Does the password work?

A password on a page can be old. RabbitMQ has an admin API, and one of its questions changes nothing: who am I?

```
$ curl -u admin:demo-broker-pass http://127.0.0.1:15672/api/whoami
{"name":"admin","tags":["administrator"],"is_internal_user":true}

$ curl -u admin:wrong-pass http://127.0.0.1:15672/api/whoami
{"error":"not_authorized","reason":"Not_Authorized"}
```

The second request is my control in the demo. A wrong password is refused, so the first answer means something.

In the real test the answer was the same: administrator. I kept to read-only questions after that, such as the list of users and their permissions. I did not need to touch a message to show what the account could do.

## Why it was Critical

The broker carries the jobs that the app hands to its background workers. An administrator can read those jobs, add new ones, delete them and manage the other accounts. Getting there took one request and no account.

![Drawing: people imagine three nights and forty exploits. What was sent was one empty logout request.](8-meme-critical.png)
*The job in the films, and the job. AI image.*

Two facts pull the other way. It was a development environment, and you needed the VPN to reach it. So this was never open to the whole internet, and I say so because a Critical without its conditions is only half a finding.

## The code behind it

The demo's logout view trusts the body:

```python
def logout(request):
    data = json.loads(request.body or "{}")
    token = data["token"]          # nothing there: KeyError
```

By itself that is a small bug. With `DEBUG = True` around it, every small bug prints the settings.

## The fix

Turn debug off everywhere except a developer's own machine:

```python
DEBUG = False
```

Then answer bad input on purpose, before it can crash:

```python
if "token" not in data:
    return JsonResponse({"error": "token is required"}, status=400)
```

Change the password that was shown, because you can't know who else has read the page. And don't let the app sign in to the broker as an administrator. In the demo I made a `worker` account that can use one queue and nothing else.

![Results table of the same requests before and after the fix, and of the broker with the admin account and the worker account.](6-after-the-fix.png)
*The app before and after, then the broker with each account. Results from my demo. AI image.*

On the real system the client switched debug off. I sent the same empty logout request again and got a plain "Server Error (500)" with nothing else on the page. They also told me that the password was changed and that the app now uses an account without admin rights.

## If you want to test for this

1. Ask the API for an address that does not exist. Look for a debug page.
2. Send dull requests with an empty body, or with one field missing. Logout is a good start.
3. If you get a debug page, read all of Settings. Search it for `://` and `@`, because that is what a password inside an address looks like.
4. If a password turns up, check with your client before you use it, and ask only a question that changes nothing.
5. Write down what limits the finding, such as a VPN or a test environment.

Only do this on systems you have permission to test.

If you run Django, this finds passwords inside addresses in your settings file:

```
grep -nE '://[^/]*:[^@]*@' settings.py
```

And `python manage.py check --deploy` warns you when debug is still on. Run both today, then log out.
