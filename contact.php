<?php
// Strip line breaks from values that end up in mail headers (header injection).
$field_name = str_replace(["\r", "\n"], '', $_POST['cf_name'] ?? '');
$field_email = filter_var($_POST['cf_email'] ?? '', FILTER_VALIDATE_EMAIL) ?: '';
$field_message = $_POST['cf_message'] ?? '';

$mail_to = 'florent.chatterji@gmail.com';
$subject = 'Message from a site visitor '.$field_name;

$body_message = 'From: '.$field_name."\n";
$body_message .= 'E-mail: '.$field_email."\n";
$body_message .= 'Message: '.$field_message;

$headers = 'From: '.$field_email."\r\n";
$headers .= 'Reply-To: '.$field_email."\r\n";

$mail_status = $field_email !== '' && mail($mail_to, $subject, $body_message, $headers);

if ($mail_status) { ?>
	<script>
		alert('Thank you for the message. We will contact you shortly.');
		window.location = 'contact.html';
	</script>
<?php
}
else { ?>
	<script>
		alert('Message failed. Please, send an email to florent.chatterji@gmail.com');
		window.location = 'contact.html';
	</script>
<?php
}
?>
