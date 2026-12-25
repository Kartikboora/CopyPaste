package copypaste.vault.service;

import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private final JavaMailSender mailSender;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    public void sendOtpEmail(String toEmail, String otp) {
        SimpleMailMessage message = new SimpleMailMessage();
        message.setFrom("techmhk09@gmail.com"); 
        message.setTo(toEmail);
        message.setSubject("Your Vault Security Code");
        message.setText("Your OTP is: " + otp + "\n\nThis code is valid for 5 minutes. Do not share it with anyone.");
        
        mailSender.send(message);
    }
}