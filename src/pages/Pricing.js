import { Link } from 'react-router-dom'

export default function Pricing({ session }) {
  // When Stripe is connected, replace these with real Stripe Checkout links
  const PRO_LINK = `mailto:miketechstudio535@gmail.com?subject=TaskFlow Pro Subscription&body=Hi Michael, I'd like to subscribe to TaskFlow Pro ($12/mo). My email is: ${session?.user?.email || ''}`
  const TEAM_LINK = `mailto:miketechstudio535@gmail.com?subject=TaskFlow Team Subscription&body=Hi Michael, I'd like to subscribe to TaskFlow Team ($29/mo). My email is: ${session?.user?.email || ''}`

  return (
    <div className="pricing-wrap">
      <div style={{textAlign:'center',marginBottom:'2rem'}}>
        <Link to="/dashboard" style={{color:'var(--muted)',fontSize:'.85rem',textDecoration:'none'}}>← Back to dashboard</Link>
      </div>
      <h1>Simple, honest pricing</h1>
      <p>Start free for 7 days. Pay only when you see the value.</p>

      <div className="pricing-grid">
        {/* PRO */}
        <div className="price-card">
          <div className="price-name">Pro</div>
          <div className="price-amount"><sup>$</sup>12</div>
          <div className="price-period">per month · billed monthly</div>
          <hr style={{border:'none',borderTop:'1px solid var(--border)',margin:'1.25rem 0'}} />
          <ul className="price-features">
            <li>Unlimited projects</li>
            <li>Up to 5 team members</li>
            <li>Kanban boards</li>
            <li>Due dates & priorities</li>
            <li>Progress tracking</li>
            <li className="no">Advanced automations</li>
            <li className="no">Priority support</li>
          </ul>
          <a href={PRO_LINK} className="price-cta price-cta-ghost">Get Pro plan</a>
        </div>

        {/* TEAM */}
        <div className="price-card featured">
          <div className="price-badge">Most popular</div>
          <div className="price-name">Team</div>
          <div className="price-amount"><sup>$</sup>29</div>
          <div className="price-period">per month · billed monthly</div>
          <hr style={{border:'none',borderTop:'1px solid rgba(200,75,47,.2)',margin:'1.25rem 0'}} />
          <ul className="price-features">
            <li>Unlimited projects</li>
            <li>Unlimited team members</li>
            <li>Kanban boards</li>
            <li>Due dates & priorities</li>
            <li>Progress tracking</li>
            <li>Advanced automations</li>
            <li>Priority support</li>
          </ul>
          <a href={TEAM_LINK} className="price-cta price-cta-main">Get Team plan →</a>
        </div>
      </div>

      <p className="pricing-note">Both plans include a 7-day free trial · Cancel any time · No hidden fees</p>

      <div style={{textAlign:'center',marginTop:'2rem',fontSize:'.82rem',color:'var(--muted)',maxWidth:'440px',margin:'2rem auto 0',lineHeight:'1.7'}}>
        <strong style={{color:'var(--text)'}}>Note:</strong> Clicking a plan will email Michael directly to set up your subscription. Full automated Stripe billing coming soon.
      </div>
    </div>
  )
}
