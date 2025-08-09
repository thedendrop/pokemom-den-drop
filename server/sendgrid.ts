import { MailService } from '@sendgrid/mail';

// SendGrid email service configuration
let mailService: MailService | null = null;

if (process.env.SENDGRID_API_KEY) {
  mailService = new MailService();
  mailService.setApiKey(process.env.SENDGRID_API_KEY);
  console.log('SendGrid email service configured');
} else {
  console.log('SendGrid API key not configured - email notifications disabled');
}

interface EmailParams {
  to: string;
  from: string;
  subject: string;
  text?: string;
  html?: string;
}

export async function sendEmail(params: EmailParams): Promise<boolean> {
  if (!mailService) {
    console.log('SendGrid not configured - skipping email send');
    return false;
  }

  try {
    await mailService.send({
      to: params.to,
      from: params.from,
      subject: params.subject,
      text: params.text,
      html: params.html,
    });
    console.log(`Email sent successfully to ${params.to}`);
    return true;
  } catch (error) {
    console.error('SendGrid email error:', error);
    return false;
  }
}

export async function sendWelcomeEmail(email: string, name?: string): Promise<boolean> {
  const firstName = name ? name.split(' ')[0] : 'Friend';
  
  return await sendEmail({
    to: email,
    from: 'noreply@thedendrop.com', // Update this with your verified sender email
    subject: 'Welcome to The Den Drop Newsletter! 🎉',
    text: `
      Welcome ${firstName}!
      
      Thank you for subscribing to The Den Drop newsletter!
      
      You'll be the first to know about:
      ✨ New mystery box releases
      🎁 Exclusive deals and promotions
      🎮 Special Pokémom collections
      🎂 Birthday party ideas and tips
      
      Stay tuned for magical surprises!
      
      Best regards,
      The Den Drop Team
      
      To unsubscribe, visit: https://thedendrop.com/unsubscribe?email=${email}
    `,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #9333ea;">Welcome ${firstName}!</h2>
        
        <p>Thank you for subscribing to The Den Drop newsletter!</p>
        
        <p>You'll be the first to know about:</p>
        <ul>
          <li>✨ New mystery box releases</li>
          <li>🎁 Exclusive deals and promotions</li>
          <li>🎮 Special Pokémom collections</li>
          <li>🎂 Birthday party ideas and tips</li>
        </ul>
        
        <p>Stay tuned for magical surprises!</p>
        
        <p>Best regards,<br>The Den Drop Team</p>
        
        <hr style="margin-top: 30px; border: none; border-top: 1px solid #ddd;">
        <p style="font-size: 12px; color: #666;">
          To unsubscribe, <a href="https://thedendrop.com/unsubscribe?email=${email}">click here</a>
        </p>
      </div>
    `
  });
}

export async function sendNewSubscriberNotification(email: string): Promise<boolean> {
  // Send notification to admin when someone subscribes
  return await sendEmail({
    to: 'admin@thedendrop.com', // Update with your admin email
    from: 'noreply@thedendrop.com',
    subject: 'New Newsletter Subscriber! 🎉',
    text: `
      Great news! You have a new newsletter subscriber:
      
      Email: ${email}
      Date: ${new Date().toLocaleString()}
      
      Total subscribers can be viewed at: https://thedendrop.com/admin/subscribers
    `,
    html: `
      <div style="font-family: Arial, sans-serif;">
        <h3>Great news! You have a new newsletter subscriber:</h3>
        
        <p><strong>Email:</strong> ${email}<br>
        <strong>Date:</strong> ${new Date().toLocaleString()}</p>
        
        <p>View all subscribers at: <a href="https://thedendrop.com/admin/subscribers">Admin Dashboard</a></p>
      </div>
    `
  });
}

export async function sendNewsletterCampaign(
  subscribers: Array<{ email: string; name?: string | null }>,
  subject: string,
  content: string
): Promise<{ sent: number; failed: number }> {
  if (!mailService) {
    console.log('SendGrid not configured - cannot send newsletter');
    return { sent: 0, failed: subscribers.length };
  }

  let sent = 0;
  let failed = 0;

  for (const subscriber of subscribers) {
    const success = await sendEmail({
      to: subscriber.email,
      from: 'newsletter@thedendrop.com', // Update with your verified sender
      subject: subject,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          ${content}
          
          <hr style="margin-top: 40px; border: none; border-top: 1px solid #ddd;">
          <p style="font-size: 12px; color: #666; text-align: center;">
            You're receiving this because you subscribed to The Den Drop newsletter.<br>
            <a href="https://thedendrop.com/unsubscribe?email=${subscriber.email}">Unsubscribe</a>
          </p>
        </div>
      `
    });

    if (success) {
      sent++;
    } else {
      failed++;
    }
  }

  return { sent, failed };
}