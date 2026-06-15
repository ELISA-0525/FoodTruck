package com.example.FoodTruck.service;

import com.example.FoodTruck.model.OrderModel;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.mail.MailException;
import org.springframework.stereotype.Service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;

@Service

public class NotificationService {

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    public void sendOrderReadyEmail(OrderModel order)
    {
        try
        {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true);

            helper.setFrom(fromEmail);
            helper.setTo(order.getCustomer().getEmail());
            helper.setSubject("🍱 Your StreetWok order #" + order.getOid() + " is ready for pickup!");
            helper.setText(buildEmailBody(order), true);

            mailSender.send(message);

            System.out.println("Email sent to: " + order.getCustomer().getEmail());
        }
        catch (MessagingException e)
        {
            System.out.println("Failed to send email: " + e.getMessage());
        }
        catch (MailException e)
        {
            System.out.println("Failed to send email: " + e.getMessage());
        }
    }

    private String buildEmailBody(OrderModel order)
    {
        String customerName = order.getCustomer().getFirstname() + " " + order.getCustomer().getLastname();
        String itemName     = order.getMenuItem().getName();
        int    qty          = order.getQuantity();
        double total        = order.getTotalprice();

        return "<html><body style='font-family:Arial,sans-serif;background:#0f0f0f;color:#f0ede8;padding:32px'>"
                + "<div style='max-width:520px;margin:0 auto;background:#1a1a1a;border-radius:16px;overflow:hidden;border:1px solid #2a2a2a'>"

                + "<div style='background:#111;padding:24px 32px;text-align:center;border-bottom:1px solid #2a2a2a'>"
                + "<div style='font-size:2rem'>🍜</div>"
                + "<div style='font-size:1.4rem;font-weight:700;color:#f0ede8'>Street<span style='color:#f4a261'>Wok</span></div>"
                + "</div>"

                + "<div style='padding:28px 32px;text-align:center;border-bottom:1px solid #2a2a2a'>"
                + "<div style='font-size:2.5rem;margin-bottom:10px'>✅</div>"
                + "<h2 style='color:#f0ede8;margin:0 0 8px'>Your order is ready!</h2>"
                + "<p style='color:#888;margin:0'>Hi <strong style='color:#f0ede8'>" + customerName + "</strong>, come pick it up now.</p>"
                + "<div style='display:inline-block;background:#1e1e1e;border:1px solid #333;border-radius:8px;padding:8px 20px;margin-top:14px;font-weight:700;color:#f4a261'>Order #" + order.getOid() + "</div>"
                + "</div>"

                + "<div style='padding:24px 32px;border-bottom:1px solid #2a2a2a'>"
                + "<h3 style='color:#888;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin:0 0 12px'>Your order</h3>"
                + "<table style='width:100%;border-collapse:collapse'>"
                + "<tr>"
                + "<td style='padding:8px 0;color:#f0ede8'>" + qty + "× " + itemName + "</td>"
                + "<td style='padding:8px 0;text-align:right;color:#f4a261;font-weight:700'>LKR " + String.format("%.2f", total) + "</td>"
                + "</tr>"
                + "</table>"
                + "</div>"

                + "<div style='padding:20px 32px;background:#111;text-align:center'>"
                + "<p style='margin:0;color:#888;font-size:13px'>💳 Payment at the truck — <strong style='color:#f0ede8'>cash, card tap, or swipe</strong></p>"
                + "</div>"

                + "<div style='padding:16px 32px;text-align:center'>"
                + "<p style='margin:0;color:#555;font-size:12px'>Thank you for choosing StreetWok 🙏</p>"
                + "</div>"

                + "</div></body></html>";
    }

}
