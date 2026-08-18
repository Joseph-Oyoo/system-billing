public void markAsPaid(Subscriber subscriber, double amount, String receipt) {
    String sql = "UPDATE billing SET status='PAID', amount_paid=?, mpesa_receipt=?, paid_at=NOW() WHERE subscriber_id=?";
    try (Connection conn = DB.getConnection();
         PreparedStatement stmt = conn.prepareStatement(sql)) {
        stmt.setDouble(1, amount);
        stmt.setString(2, receipt);
        stmt.setInt(3, subscriber.getId());
        stmt.executeUpdate();
    } catch (SQLException e) {
        e.printStackTrace();
    }
}