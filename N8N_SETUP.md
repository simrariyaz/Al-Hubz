# AL HUBZ — n8n + Google Sheets setup

You need **3 workflows** in n8n. Workflow 1 you may already have. All three read/write the **Orders** tab.

**Orders tab headers (row 1, exactly):**
`order_id | customer_name | phone | address | order_type | items_json | total | status | created_at | instructions`

> Tip: select the `phone` column → Format → Number → **Plain text**.

Every webhook below should use the **Production URL** (contains `/webhook/`, not `/webhook-test/`) and the workflow must be switched **Active** (toggle at top right).

---

## Workflow 1 — Place order (you probably have this)

`Webhook (POST, path alhubz-order)` → `Google Sheets (Append Row → Orders)` → `Respond to Webhook`

- Webhook → **Respond**: *Using 'Respond to Webhook' Node*
- Google Sheets maps `{{ $json.body.<column> }}` for all 10 columns (order_id, customer_name, phone, address, order_type, items_json, total, status, created_at, instructions)
- Respond to Webhook → Respond With **JSON**, body `{ "ok": true }`

The website now saves new orders with status **Pending** (old rows saying "New" are treated as Pending).

---

## Workflow 2 — Get all orders  (used by admin dashboard AND customer tracking)

`Webhook (GET, path alhubz-get-orders)` → `Google Sheets (Get Row(s) → Orders)` → `Respond to Webhook`

1. **Webhook node**
   - HTTP Method: `GET`
   - Path: `alhubz-get-orders`
   - Respond: **Using 'Respond to Webhook' Node**
2. **Google Sheets node**
   - Operation: **Get Row(s)**
   - Document: *Al Hubz DB* · Sheet: **Orders**
   - No filters (so it returns every row)
   - In **Settings** (gear tab) switch on **Always Output Data** (so an empty sheet doesn't break it)
3. **Respond to Webhook node**
   - Respond With: **All Incoming Items**

Copy the **Production URL** → `N8N_GET_ORDERS_URL` in `.env.local`.

---

## Workflow 3 — Update order status

`Webhook (POST, path alhubz-update-status)` → `Google Sheets (Update Row → Orders)` → `Respond to Webhook`

1. **Webhook node**
   - HTTP Method: `POST`
   - Path: `alhubz-update-status`
   - Respond: **Using 'Respond to Webhook' Node**
2. **Google Sheets node**
   - Operation: **Update Row**
   - Document: *Al Hubz DB* · Sheet: **Orders**
   - **Column to match on:** `order_id`
   - Mapping column mode: *Map Each Column Manually*
   - `order_id` → `{{ $json.body.order_id }}`
   - `status` → `{{ $json.body.status }}`
3. **Respond to Webhook node**
   - Respond With: **JSON**
   - Body: `{ "ok": true }`

Copy the **Production URL** → `N8N_UPDATE_STATUS_URL` in `.env.local`.

---

## Optional: protect the webhooks with a secret

The website sends the header `X-Webhook-Secret` if you set `N8N_WEBHOOK_SECRET`.
In each Webhook node → **Authentication: Header Auth** → create a credential with
Name `X-Webhook-Secret` and Value = the same secret you put in `.env.local`.
(The order-placing webhook sends it too, so set it on all three or none.)

---

## Admin login

In `.env.local` set:

```
ADMIN_USERNAME=your-username
ADMIN_PASSWORD=a-strong-password
ADMIN_SESSION_SECRET=any-long-random-text-16-chars-or-more
```

Restart `npm run dev`, then open http://localhost:3000/admin.
The password lives only on the server; the browser only ever receives a signed, HttpOnly cookie.

---

## How to test

1. Place an order on the website → a row appears in **Orders** (status `Pending`).
2. Open `/admin/login`, sign in → the order is in Overview and Orders.
3. Open the order, press **Confirmed** → a green toast appears and the `status` cell in the Google Sheet changes.
4. Open `/track`, enter the order ID + phone → it shows **Confirmed**.
5. Change status again in admin → the tracking page updates within ~20 seconds.

## Deploying to Vercel later

Add the same variables in Vercel → Project → Settings → Environment Variables.
Vercel cannot reach `localhost`, so n8n needs a public HTTPS address (for example a free Cloudflare Tunnel).
