import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Menu, X } from "lucide-react";
import Brand from "../components/brand/Brand";
import "../components/brand/brand.css";
import "./Index_Website.css";

const navItems = [
  { name: "Who it's for", href: "#who" },
  { name: "How a drive runs", href: "#drive" },
  { name: "Questions", href: "#faq" },
];

const shortlist = [
  { roll: "CS21-014", slot: "10:00" },
  { roll: "CS21-032", slot: "10:30" },
  { roll: "IT21-007", slot: "11:00" },
  { roll: "EC21-051", slot: "11:30" },
];

const audiences = [
  {
    name: "Students",
    summary: "Keep one profile and apply from it all season.",
    tasks: [
      "Browse jobs and internships, and see the full role before applying",
      "Track every application and interview slot",
      "Turn your profile into a portfolio you can share",
    ],
    path: "/student-login",
    action: "Student login",
  },
  {
    name: "Colleges",
    summary: "Run the placement cell without the spreadsheet chase.",
    tasks: [
      "Add a whole batch of students from an Excel file",
      "See which companies are hiring and who has applied",
      "Follow placement rate and salaries by department",
    ],
    path: "/college-login",
    action: "College login",
  },
  {
    name: "Companies",
    summary: "Hire from campus with every applicant in one place.",
    tasks: [
      "Post full-time, part-time, contract and internship roles",
      "Compare applicants on academics, projects and experience",
      "Schedule interviews, then accept or reject with a note",
    ],
    path: "/company-login",
    action: "Company login",
  },
];

const steps = [
  { who: "Company", title: "Posts the role", text: "Job type, location, pay and the skills it needs." },
  { who: "College", title: "Brings its students", text: "The placement cell adds the batch and reviews open roles." },
  { who: "Student", title: "Applies", text: "The profile goes with the application, so nothing is retyped." },
  { who: "Company", title: "Interviews", text: "Picks applicants, sets a slot and shares the meeting link." },
  { who: "Student", title: "Gets the result", text: "The decision shows up next to the application." },
];

const faqs = [
  {
    q: "What does it cost?",
    a: "Colleges and companies use Campus Connect for free. Students pay a one-time ₹85 for KYC, which verifies their identity.",
  },
  {
    q: "How do I get an account?",
    a: "Students can sign up from the student login page. If your college has already added you, sign in with the email address it used.",
  },
  {
    q: "Are internships listed too?",
    a: "Yes. Internships sit alongside full-time and part-time jobs, and you can filter the list by type.",
  },
  {
    q: "How do interviews work?",
    a: "The company picks a time and you see it in your interview schedule, along with the link to join.",
  },
  {
    q: "What does a college see about its students?",
    a: "The placement cell sees its own students' applications, plus placement and salary figures by department.",
  },
];

const Index_Website: React.FC = () => {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className="lp" id="home">
      <header className="lp-header">
        <div className="lp-wrap lp-bar">
          <a href="#home" aria-label="Campus Connect home"><Brand /></a>
          <nav id="lp-menu" className={menuOpen ? "lp-nav is-open" : "lp-nav"} aria-label="Main">
            {navItems.map((item) => (
              <a key={item.href} href={item.href} onClick={() => setMenuOpen(false)}>{item.name}</a>
            ))}
            <Link className="lp-btn lp-btn-ink" to="/login_panel">Log in</Link>
          </nav>
          <button
            type="button"
            className="lp-toggle"
            aria-expanded={menuOpen}
            aria-controls="lp-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>
      </header>

      <main>
        <section className="lp-hero">
          <div className="lp-wrap lp-hero-grid">
            <div>
              <h1>Campus placements, from first notice to final offer</h1>
              <p className="lp-lead">
                Students, placement cells and recruiters work from the same list of
                roles, applications and interview slots.
              </p>
              <div className="lp-actions">
                <Link className="lp-btn lp-btn-pink" to="/student-login">Find a job or internship</Link>
                <Link className="lp-btn lp-btn-line" to="/company-login">Hire from campus</Link>
              </div>
            </div>

            <figure className="lp-board">
              <div className="lp-sheet lp-sheet-role">
                <p className="lp-sheet-head">Placement cell</p>
                <h2>Frontend developer</h2>
                <dl>
                  <div><dt>Type</dt><dd>Full-time</dd></div>
                  <div><dt>Location</dt><dd>Pune</dd></div>
                  <div><dt>Open to</dt><dd>CS, IT, EC</dd></div>
                  <div><dt>Apply by</dt><dd>Friday, 5 pm</dd></div>
                </dl>
              </div>
              <div className="lp-sheet lp-sheet-list">
                <h2>Interview slots</h2>
                <ul>
                  {shortlist.map((s) => (
                    <li key={s.roll}><span>{s.roll}</span><span>{s.slot}</span></li>
                  ))}
                </ul>
              </div>
              <div className="lp-slip">Offer accepted</div>
              <figcaption>Sample notices</figcaption>
            </figure>
          </div>
        </section>

        <section className="lp-who" id="who">
          <div className="lp-wrap">
            <h2 className="lp-title">Three logins, one placement season</h2>
            {audiences.map((a) => (
              <article key={a.name}>
                <h3>{a.name}</h3>
                <div>
                  <p>{a.summary}</p>
                  <ul>{a.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
                </div>
                <Link className="lp-btn lp-btn-line" to={a.path}>{a.action}</Link>
              </article>
            ))}
          </div>
        </section>

        <section className="lp-drive" id="drive">
          <div className="lp-wrap">
            <h2 className="lp-title">How a drive runs</h2>
            <ol>
              {steps.map((s) => (
                <li key={s.title} data-who={s.who}>
                  <span className="lp-who-tag">{s.who}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="lp-faq" id="faq">
          <div className="lp-wrap lp-faq-grid">
            <div>
              <h2 className="lp-title">Questions people ask first</h2>
              <p>Something else? <Link to="/contact">Contact us</Link></p>
            </div>
            <div>
              {faqs.map((f, i) => (
                <details key={f.q} open={i === 0}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="lp-footer">
        <img className="lp-footer-flower" src="/images/flower_logo.PNG" alt="" />
        <div className="lp-wrap">
          <Brand />
          <nav aria-label="Footer">
            {audiences.map((a) => <Link key={a.path} to={a.path}>{a.action}</Link>)}
            <Link to="/contact">Contact us</Link>
          </nav>
          <p>© {new Date().getFullYear()} Campus Connect</p>
        </div>
      </footer>
    </div>
  );
};

export default Index_Website;
