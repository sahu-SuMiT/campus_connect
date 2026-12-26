import React from 'react';
import { Link } from 'react-router-dom';
import { Field, PublicPage } from '../components/brand/AuthLayout';

const SUPPORT_EMAIL = 'support@campusconnect.com';

const Contact = () => {
  // There is no contact endpoint, so the form hands the message to the visitor's email app.
  const handleSubmit = (e) => {
    e.preventDefault();
    const data = new FormData(e.target);
    const subject = encodeURIComponent(data.get('subject'));
    const body = encodeURIComponent(`${data.get('message')}\n\n${data.get('name')}`);
    window.location.href = `mailto:${SUPPORT_EMAIL}?subject=${subject}&body=${body}`;
  };

  return (
    <PublicPage link={<Link className="au-link" to="/login_panel">Log in</Link>}>
      <main className="lp-wrap au-contact">
        <div>
          <h1>Contact us</h1>
          <dl>
            <div><dt>Email</dt><dd><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></dd></div>
            <div><dt>Phone</dt><dd><a href="tel:+919876543210">+91 9876543210</a></dd></div>
            <div><dt>Address</dt><dd>Bangalore, Karnataka, India</dd></div>
          </dl>
        </div>
        <form onSubmit={handleSubmit}>
          <Field label="Name" id="contact-name" name="name" autoComplete="name" required />
          <Field label="Subject" id="contact-subject" name="subject" required />
          <div className="au-field">
            <label htmlFor="contact-message">Message</label>
            <textarea id="contact-message" name="message" required />
          </div>
          <button type="submit" className="lp-btn lp-btn-pink">Write in your email app</button>
          <p>This opens your email app with the message filled in, ready to send.</p>
        </form>
      </main>
    </PublicPage>
  );
};

export default Contact;
