# Wallpaper Store

A website where your followers browse 4K wallpapers and tutorials, pay you by UPI QR, UPI ID or PayPal, and download what they bought. **Only you can upload**, from the admin page, with your GitHub access key.

- `index.html`: the store your followers see
- `admin.html`: your Studio (upload, approve payments, edit, settings)
- `data/`: the catalog and unlock files (the Studio writes these for you)
- `media/`: previews, free files and locked paid files (the Studio writes these too)

Paid files are stored **encrypted**. A buyer can only open one after you approve their payment.

---

## 1. Put the site online (Cloudflare Pages, free)

GitHub Pages doesn't allow shops, so the site is hosted on Cloudflare Pages. It rebuilds automatically every time this repository changes.

1. Sign up at **dash.cloudflare.com** (free).
2. Go to **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Connect your GitHub account and pick the **wallpaper-store** repository.
4. Build settings: Framework preset **None**, Build command `exit 0`, Build output directory **leave empty**.
5. Tap **Save and Deploy**.

If Cloudflare set the project up as a **Worker** instead (its settings show a "Deploy command" of `npx wrangler deploy`), that works too: the included `wrangler.jsonc` tells it to publish this folder as a website. Keep the project name `wallpaper-store`, or change `name` in `wrangler.jsonc` to match. You get an address like `https://wallpaper-store.pages.dev`.

Optional: buy a domain (for example `yourname.in`) and add it under the project's **Custom domains**.

## 2. Make your GitHub access key (one time)

1. Open https://github.com/settings/personal-access-tokens/new
2. Name it "Wallpaper store" and pick an expiry (for example 1 year).
3. Repository access: **Only select repositories** → `wallpaper-store`.
4. Permissions → Repository permissions → **Contents: Read and write**.
5. Generate and copy the key (it starts with `github_pat_`). GitHub shows it only once.

Never share this key. Anyone who has it can change your store.

## 3. Set up your store

1. Open `https://YOUR-SITE.pages.dev/admin.html`.
2. Sign in with your GitHub username, `wallpaper-store`, branch `main`, your access key and a **secret phrase**.
   - The secret phrase locks your paid files. Use the same one every time and write it down.
     If you lose it, paid items must be uploaded again.
3. **Settings:** store name, UPI ID, your UPI QR code image, PayPal.me username, WhatsApp and Instagram.
4. **Upload:** add wallpapers (price 0 = free) and tutorials.

Every save makes one GitHub commit, and the site updates about a minute later.

## How a sale works

1. A follower taps **Buy**, scans your QR (or uses Open UPI app / PayPal) and pays.
2. They type their UTR / transaction ID and get an **unlock code** plus a ready message to send you on WhatsApp or Instagram.
3. You check the money arrived in your bank or UPI app, open Studio → **Payments**, paste their message, and tap **Approve and unlock**.
4. About a minute later the item unlocks in their **My purchases** and they can download the clean full-size file.

## Limits to know

- **Files up to 24 MB each** (Cloudflare Pages serves files up to 25 MiB). Put longer tutorial videos on YouTube (unlisted) or Google Drive and paste the link. Paid links are locked too.
- **500 builds a month** on Cloudflare's free plan. Each upload batch, settings save or approval uses one.
- **Payments are confirmed by you.** Nothing checks UPI or PayPal automatically. For automatic checking and instant downloads, add a payment gateway such as Razorpay or Cashfree later.
- **PayPal in India only receives international payments.** Indian buyers should use UPI.
- **The code is public** if the repository is public. Your keys and paid files stay safe because paid files are encrypted, and your access key and secret phrase are never stored in the repository.
- A buyer who downloads a file could still share it. That's true of every digital download.
