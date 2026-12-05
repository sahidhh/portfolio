# Social preview (og.png)

`og-source.html` is the source for `../og.png` (1200x630, shown by LinkedIn, Slack, WhatsApp and X).
The logo is `../logo.svg`; the same mark is inlined in `og-source.html`.

Render after an edit (headless Chrome, 1200x630 at 1x):

```
"C:\Program Files\Google\Chrome\Application\chrome.exe" --headless=new --hide-scrollbars --window-size=1200,630 --virtual-time-budget=5000 --screenshot=og.png og/og-source.html
```

Keep the three proof numbers in step with the proof strip in `../index.html`.
