@WebServlet("/mpesa/callback")
public class MpesaCallbackServlet extends HttpServlet {

    protected void doPost(HttpServletRequest req, HttpServletResponse resp)
            throws IOException {

        // 1. Read the JSON body M-Pesa sends
        String body = req.getReader().lines().collect(Collectors.joining());
        JSONObject json = new JSONObject(body);

        JSONObject stkCallback = json.getJSONObject("Body").getJSONObject("stkCallback");
        int resultCode = stkCallback.getInt("ResultCode");

        if (resultCode == 0) {
            // Payment succeeded — extract details
            JSONArray items = stkCallback.getJSONObject("CallbackMetadata").getJSONArray("Item");
            double amount = 0;
            String mpesaReceipt = "";
            String phone = "";

            for (int i = 0; i < items.length(); i++) {
                JSONObject item = items.getJSONObject(i);
                String name = item.getString("Name");
                if (name.equals("Amount")) amount = item.getDouble("Value");
                if (name.equals("MpesaReceiptNumber")) mpesaReceipt = item.getString("Value");
                if (name.equals("PhoneNumber")) phone = item.getString("Value");
            }

            // 2. Update billing record in DB
            BillingService billingService = new BillingService();
            Subscriber subscriber = billingService.findByPhone(phone);
            if (subscriber != null) {
                billingService.markAsPaid(subscriber, amount, mpesaReceipt);

                // 3. Send automated confirmation SMS
                String message = String.format(
                    "Payment received! KES %.2f confirmed (Receipt: %s). Your subscription is now active. Thank you.",
                    amount, mpesaReceipt
                );
                SmsService.send(phone, message);
            }
        }

        // Always respond 200 OK so Safaricom doesn't retry
        resp.setStatus(200);
        resp.getWriter().write("{\"ResultCode\":0,\"ResultDesc\":\"Accepted\"}");
    }
}
const form = document.getElementById('notifyNumberForm');
const tableBody = document.querySelector('#notifyNumbersTable tbody');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const phone = document.getElementById('notifyPhone').value.trim();
  const label = document.getElementById('notifyLabel').value.trim();

  const res = await fetch('/api/notify-numbers', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone, label })
  });

  if (res.ok) {
    form.reset();
    loadNotifyNumbers();
  } else {
    alert('Could not save number');
  }
});

async function loadNotifyNumbers() {
  const res = await fetch('/api/notify-numbers');
  const numbers = await res.json();
  tableBody.innerHTML = numbers.map(n => `
    <tr>
      <td>${n.phone}</td>
      <td>${n.label || '-'}</td>
      <td><button onclick="removeNotifyNumber(${n.id})">Remove</button></td>
    </tr>
  `).join('');
}

async function removeNotifyNumber(id) {
  await fetch(`/api/notify-numbers/${id}`, { method: 'DELETE' });
  loadNotifyNumbers();
}

loadNotifyNumbers();
@WebServlet("/api/notify-numbers/*")
public class NotifyNumberServlet extends HttpServlet {

    protected void doGet(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        List<NotifyNumber> numbers = new NotifyNumberService().getAll();
        resp.setContentType("application/json");
        resp.getWriter().write(new Gson().toJson(numbers));
    }

    protected void doPost(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String body = req.getReader().lines().collect(Collectors.joining());
        JSONObject json = new JSONObject(body);
        String phone = json.getString("phone");
        String label = json.optString("label", "");

        new NotifyNumberService().add(phone, label);
        resp.setStatus(201);
    }

    protected void doDelete(HttpServletRequest req, HttpServletResponse resp) throws IOException {
        String idStr = req.getPathInfo().replace("/", "");
        new NotifyNumberService().remove(Integer.parseInt(idStr));
        resp.setStatus(204);
    }
}
CREATE TABLE notify_numbers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    phone VARCHAR(15) NOT NULL,
    label VARCHAR(50),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
List<NotifyNumber> notifyList = new NotifyNumberService().getAll();
String adminMsg = String.format(
    "Payment received: KES %.2f from %s (Receipt: %s)",
    amount, phone, mpesaReceipt
);
for (NotifyNumber n : notifyList) {
    SmsService.send(n.getPhone(), adminMsg);
}