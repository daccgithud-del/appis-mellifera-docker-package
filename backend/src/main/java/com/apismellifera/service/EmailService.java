package com.apismellifera.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.JavaMailSenderImpl;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

import java.util.Properties;

@Service
public class EmailService {
    private static final Logger logger = LoggerFactory.getLogger(EmailService.class);

    @Value("${front.site.url}")
    private String appisMelliferaSite;

    @Autowired
    private JavaMailSender javaMailSender;

    @Value("${spring.mail.username}")
    private String email;
    @Value("${spring.mail.password}")
    private String password;

    public void sendEmail(String destiny, String subject, String message) throws MessagingException {
        JavaMailSenderImpl mailSender = new JavaMailSenderImpl();
        mailSender.setHost("smtp.gmail.com");
        mailSender.setPort(587);

        mailSender.setUsername(email);
        mailSender.setPassword(password);

        Properties props = mailSender.getJavaMailProperties();
        props.put("mail.transport.protocol", "smtp");
        props.put("mail.smtp.auth", "true");
        props.put("mail.smtp.starttls.enable", "true");
        props.put("mail.smtp.connectiontimeout", "10000");
        props.put("mail.smtp.timeout", "10000");
        props.put("mail.smtp.writetimeout", "10000");
        props.put("mail.debug", "true");

        MimeMessage mimeMessage = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, true);

        helper.setFrom(email);
        helper.setTo(destiny);
        helper.setSubject(subject);
        helper.setText(message);

        mailSender.send(mimeMessage);
    }

    public String getConfirmationMessage(String token) {
        return "Gracias por registrarte en nuestra plataforma.\n\n"
                + "Por favor, haz clic en el siguiente enlace para confirmar tu dirección de correo electrónico:\n\n"
                + appisMelliferaSite + "auth/activateaccount/" + token + "\n\n"
                + "Si no has solicitado este registro, puedes ignorar este mensaje.\n\n"
                + "Atentamente,\n Appis Mellifera";
    }

    public String getSubjectMain() {
        return "Correo de confirmacion Appis Mellifera";
    }

    public String getConfirmationBeekeeperMessage(String token, String nombre, String email) {
        return "Se ha registrado un nuevo usuario en la plataforma.\n\n"
                + "Datos del Usuario:\n"
                + "     - Nombre: " + nombre + " \n"
                + "     - Email: " + email + " \n"
                + "Por favor, haz clic en el siguiente enlace para activar la cuenta:\n\n"
                + appisMelliferaSite + "auth/activateaccount/" + token + "\n\n"
                + "Atentamente,\n Appis Mellifera";
    }

    public String getSubjectBeekeeperMain(String nombre) {
        return "Nuevo usuario " + nombre;
    }

    public String getResetPasswordMessage(String token) {
        return "Recibiste este correo porque has solicitado restablecer tu contraseña en nuestra plataforma.\n\n"
                + "Por favor, haz clic en el siguiente enlace para restablecer tu contraseña:\n\n"
                + appisMelliferaSite + "auth/reestablishpassword/" + token + "\n\n"
                + "Si no has solicitado restablecer tu contraseña, puedes ignorar este mensaje.\n\n"
                + "Atentamente,\nAppis Mellifera";
    }

    public String getForgetPasswordSubject() {
        return "Reestablecer Contraseña AppisMellifera";
    }

    public String getSampleAssociatedMessageForUnregisteredUser(String email) {
        return "Hola,\n\n"
                + "Se ha asociado una nueva muestra a tu dirección de correo electrónico: " + email + ".\n\n"
                + "Para acceder y consultar los detalles de la muestra, por favor regístrate en nuestra plataforma utilizando este mismo correo electrónico.\n\n"
                + "Puedes crear tu cuenta en el siguiente enlace:\n"
                + appisMelliferaSite + "auth/register\n\n"                + "\n\n"
                + "Atentamente,\nAppis Mellifera";
    }


    public String getSampleAssociatedSubjectForUnregisteredUser() {
        return "Se ha asociado una muestra a tu correo | Appis Mellifera";
    }

    public String getSampleAssociatedMessageForRegisteredUser(String email) {
        return "Hola,\n\n"
                + "Te informamos que se ha asociado una nueva muestra a tu cuenta registrada con el correo: " + email + ".\n\n"
                + "Puedes ingresar a la plataforma para consultar los detalles de la muestra accediendo con tus credenciales en el siguiente enlace:\n"
                + appisMelliferaSite + "auth/login\n\n"
                + "Atentamente,\nAppis Mellifera";
    }

    public String getSampleAssociatedSubjectForRegisteredUser() {
        return "Nueva muestra asociada a tu cuenta | Appis Mellifera";
    }


    public String getSampleUpdatedMessageForUnregisteredUser(String email) {
        return "Hola,\n\n"
                + "La muestra asociada a tu dirección de correo electrónico (" + email + ") ha sido actualizada recientemente.\n\n"
                + "Si aún no te has registrado, puedes hacerlo utilizando este mismo correo para acceder y consultar los cambios en la muestra.\n\n"
                + "Regístrate aquí:\n"
                + appisMelliferaSite + "auth/register\n\n"
                + "Atentamente,\nAppis Mellifera";
    }

    public String getSampleUpdatedSubjectForUnregisteredUser() {
        return "Actualización de muestra asociada a tu correo | Appis Mellifera";
    }

    public String getSampleUpdatedMessageForRegisteredUser(String email) {
        return "Hola,\n\n"
                + "Te informamos que una muestra asociada a tu cuenta registrada con el correo " + email + " ha sido actualizada.\n\n"
                + "Puedes ingresar a la plataforma para consultar los detalles actualizados de la muestra en el siguiente enlace:\n"
                + appisMelliferaSite + "auth/login\n\n"
                + "Atentamente,\nAppis Mellifera";
    }

    public String getSampleUpdatedSubjectForRegisteredUser() {
        return "Muestra actualizada en tu cuenta | Appis Mellifera";
    }

    public String getAccountActivatedMessage(String nombre) {
        return "Hola " + nombre + ",\n\n"
                + "Tu cuenta ha sido activada exitosamente. Ya puedes acceder a todas las funcionalidades de nuestra plataforma.\n\n"
                + "Ingresa a la plataforma desde el siguiente enlace:\n"
                + appisMelliferaSite + "auth/login\n\n"
                + "¡Gracias por unirte a Appis Mellifera!\n\n"
                + "Atentamente,\nAppis Mellifera";
    }

    public String getAccountActivatedSubject() {
        return "Cuenta activada exitosamente | Appis Mellifera";
    }

    public String getCorrelationRequestSubject(String sampleName) {
        return "Solicitud de correlación de muestra – " + sampleName + " | Appis Mellifera";
    }

    public String getCorrelationRequestMessage(
            String analystName,
            String sampleId,
            String sampleName,
            String emailBeekeeper,
            String typeContainer,
            String dateHarvest,
            String dateReceipt
    ) {
        return "Hola " + analystName + ",\n\n"
                + "Se ha recibido una solicitud de correlación de muestra por parte del apicultor asociada al siguiente registro en el sistema.\n\n"

                + "Información de la muestra:\n"
                + "     - Nombre de la muestra: " + sampleName + "\n"
                + "     - ID de la muestra: " + sampleId + "\n"
                + "     - Correo del apicultor: " + emailBeekeeper + "\n"
                + "     - Tipo de contenedor: " + typeContainer + "\n"
                + "     - Fecha de cosecha: " + dateHarvest + "\n"
                + "     - Fecha de recepción: " + dateReceipt + "\n\n"

                + "Para continuar con el proceso de correlación, por favor accede al siguiente enlace:\n\n"
                + appisMelliferaSite + "admin/uploadcorrelate/" + sampleId + "\n\n"

                + "Si encuentras alguna inconsistencia o tienes observaciones adicionales, por favor regístralas directamente en la plataforma.\n\n"

                + "Este mensaje fue generado automáticamente por el sistema.\n"
                + "Por favor, no responder a este correo.\n\n"

                + "Atentamente,\n"
                + "Appis Mellifera";
    }

}
