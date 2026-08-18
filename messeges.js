public class SmsService {
    private static final String API_KEY = "your_africastalking_api_key";
    private static final String USERNAME = "your_username";

    public static void send(String phone, String message) {
        try {
            String url = "https://api.africastalking.com/version1/messaging";

            HttpClient client = HttpClient.newHttpClient();
            String formData = "username=" + USERNAME
                    + "&to=" + phone
                    + "&message=" + URLEncoder.encode(message, "UTF-8");

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("apiKey", API_KEY)
                    .header("Content-Type", "application/x-www-form-urlencoded")
                    .header("Accept", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(formData))
                    .build();

            client.send(request, HttpResponse.BodyHandlers.ofString());
        } catch (Exception e) {
            e.printStackTrace(); // log properly in production
        }
    }
}