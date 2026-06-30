import { useRef } from 'react'

export default function ProfileView({ profile, setProfile }) {
  const logoInput = useRef(null)

  const set = (field, value) => setProfile(p => ({ ...p, [field]: value }))

  const handleLogo = (e) => {
    const file = e.target.files[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => set('logo', ev.target.result)
    reader.readAsDataURL(file)
  }

  return (
    <div className="view-outer">
      <div className="view-container">
        <div className="view-header">
          <div>
            <h2 className="view-title">My Profile</h2>
            <p className="view-sub">Saved as the sender on every invoice you create.</p>
          </div>
        </div>

        <div className="pane">
          <div className="profile-logo-row">
            <div
              className="profile-logo-area"
              onClick={() => logoInput.current.click()}
              title="Click to change logo"
            >
              {profile.logo
                ? <img src={profile.logo} alt="Logo" className="profile-logo-img" />
                : <span className="profile-logo-placeholder">+ Logo</span>}
              <input ref={logoInput} type="file" accept="image/*" onChange={handleLogo} hidden />
            </div>
            <div className="profile-logo-info">
              <p className="profile-logo-label">Business logo</p>
              <p className="profile-logo-hint">Appears on your invoices. PNG or SVG recommended.</p>
              <div className="profile-logo-actions">
                <button className="btn-ghost-sm" onClick={() => logoInput.current.click()}>
                  {profile.logo ? 'Change' : 'Upload'}
                </button>
                {profile.logo && (
                  <button className="btn-ghost-sm danger" onClick={() => set('logo', null)}>
                    Remove
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="form-divider" />

          <div className="form-grid">
            <div className="form-field">
              <label className="form-label">Full Name</label>
              <input
                className="input"
                value={profile.name}
                placeholder="John Doe"
                onChange={e => set('name', e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Company / Business Name</label>
              <input
                className="input"
                value={profile.company}
                placeholder="Acme Inc."
                onChange={e => set('company', e.target.value)}
              />
            </div>
            <div className="form-field span-2">
              <label className="form-label">Street Address</label>
              <input
                className="input"
                value={profile.address}
                placeholder="123 Main Street"
                onChange={e => set('address', e.target.value)}
              />
            </div>
            <div className="form-field span-2">
              <label className="form-label">City, Country / ZIP</label>
              <input
                className="input"
                value={profile.city}
                placeholder="Bucharest, Romania 010000"
                onChange={e => set('city', e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Email</label>
              <input
                className="input"
                type="email"
                value={profile.email}
                placeholder="you@company.com"
                onChange={e => set('email', e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Phone</label>
              <input
                className="input"
                value={profile.phone}
                placeholder="+40 700 000 000"
                onChange={e => set('phone', e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">VAT / Tax Number</label>
              <input
                className="input"
                value={profile.vatNumber}
                placeholder="RO12345678"
                onChange={e => set('vatNumber', e.target.value)}
              />
            </div>
            <div className="form-field">
              <label className="form-label">Website</label>
              <input
                className="input"
                value={profile.website}
                placeholder="https://yoursite.com"
                onChange={e => set('website', e.target.value)}
              />
            </div>
          </div>

          <p className="form-hint-footer">Changes are saved automatically.</p>
        </div>
      </div>
    </div>
  )
}
