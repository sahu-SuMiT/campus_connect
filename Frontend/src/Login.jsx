import React from 'react';
import { Link } from 'react-router-dom';
import { PublicPage } from './components/brand/AuthLayout';

const adminPortalUrl = import.meta.env.VITE_ADMIN_URL || 'http://localhost:8080';

const loginOptions = [
  { name: 'Student', description: 'Apply for jobs and internships, and keep track of your interviews.', path: '/student-login' },
  { name: 'College', description: 'Add your students and follow how placements are going.', path: '/college-login' },
  { name: 'Company', description: 'Post roles, review applicants and schedule interviews.', path: '/company-login' },
];

const Login = () => (
  <PublicPage link={<a className="au-link" href={adminPortalUrl}>Admin login</a>}>
    <main className="au-choose">
      <div className="lp-wrap">
        <h1>Who's logging in?</h1>
        <div className="au-doors">
          {loginOptions.map((option) => (
            <Link key={option.path} className="au-door" to={option.path}>
              <h2>{option.name}</h2>
              <p>{option.description}</p>
              <span className="lp-btn lp-btn-line">{option.name} login</span>
            </Link>
          ))}
        </div>
        <p>New here? Choose your login, then create an account from that page.</p>
      </div>
    </main>
  </PublicPage>
);

export default Login;
