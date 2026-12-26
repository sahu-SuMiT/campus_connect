import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import Brand from './Brand';
import './brand.css';
import './AuthLayout.css';

/* Page frame shared by the login, password and contact pages. */
export const PublicPage = ({ link, children }) => (
  <div className="lp au">
    <header className="lp-header">
      <div className="lp-wrap lp-bar">
        <Link to="/" aria-label="Campus Connect home"><Brand /></Link>
        {link}
      </div>
    </header>
    {children}
  </div>
);

/* Cyan panel with a pinned notice on one side, the form on the other. */
const AuthLayout = ({ heading, intro, notice, demo, children }) => (
  <PublicPage link={<Link className="au-link" to="/login_panel">All logins</Link>}>
    <main className="au-split">
      <aside className="au-side">
        <div className="au-note">
          <h2>{notice.title}</h2>
          <ul>{notice.items.map((item) => <li key={item}>{item}</li>)}</ul>
        </div>
        {demo && (
          <details className="au-demo">
            <summary>Show demo login</summary>
            <p>{demo.email}<br />{demo.password}</p>
          </details>
        )}
      </aside>
      <section className="au-main">
        <div className="au-form">
          <h1>{heading}</h1>
          <p className="au-intro">{intro}</p>
          {children}
        </div>
      </section>
    </main>
  </PublicPage>
);

export const Field = ({ label, id, error, type = 'text', ...input }) => {
  const [visible, setVisible] = useState(false);
  const isPassword = type === 'password';
  return (
    <div className="au-field">
      <label htmlFor={id}>{label}</label>
      <div className="au-input">
        <input
          id={id}
          type={isPassword && visible ? 'text' : type}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-error` : undefined}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? 'Hide password' : 'Show password'}
          >
            {visible ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        )}
      </div>
      {error && <p className="au-error" id={`${id}-error`}>{error}</p>}
    </div>
  );
};

export const Message = ({ type, children }) =>
  children ? (
    <p className={`au-message is-${type}`} role={type === 'error' ? 'alert' : 'status'}>{children}</p>
  ) : null;

export const notices = {
  student: {
    title: 'For students',
    items: ['Browse jobs and internships', 'Track your applications', 'Check your interview schedule'],
  },
  college: {
    title: 'For placement cells',
    items: ['Add students from an Excel file', 'See who is hiring', 'Follow placements by department'],
  },
  company: {
    title: 'For recruiters',
    items: ['Post jobs and internships', 'Compare applicants', 'Schedule interviews'],
  },
};

export default AuthLayout;
