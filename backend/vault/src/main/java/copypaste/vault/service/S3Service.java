package copypaste.vault.service;

import java.time.LocalDate;
import java.util.UUID;
import java.io.IOException;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.PutObjectRequest;

@Service
public class S3Service {

    private final S3Client s3Client;

    @Value("${aws.s3.bucket-name}")
    private String bucketName;

    public S3Service(S3Client s3Client) {
        this.s3Client = s3Client;
    }

    public String uploadFile(
            MultipartFile file,
            Long userId
    ) throws IOException {

        LocalDate now = LocalDate.now();

        String key =
                "user-" +
                userId +
                "/" +
                now.getYear() +
                "/" +
                String.format(
                        "%02d",
                        now.getMonthValue()
                ) +
                "/" +
                UUID.randomUUID() +
                "-" +
                file.getOriginalFilename();

        PutObjectRequest request =
                PutObjectRequest.builder()
                        .bucket(bucketName)
                        .key(key)
                        .contentType(file.getContentType())
                        .build();

        s3Client.putObject(
                request,
                RequestBody.fromBytes(
                        file.getBytes()
                )
        );

        return String.format(
                "https://%s.s3.ap-south-1.amazonaws.com/%s",
                bucketName,
                key
        );
    }
}