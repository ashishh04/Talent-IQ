import { NavLink } from 'react-router-dom'
import { LayoutGrid } from 'lucide-react'
import Logo, { PORTAL_NAME } from './Logo'

/** Thin strip above every public page, so the portal and both products are one click apart. */
export default function ProductBar() {
  return (
    <div className="pbar">
      <div className="pbar-in">
        <NavLink to="/" end className="pbar-link"><Logo size={16} product="platform" />{PORTAL_NAME}</NavLink>
        <span className="pbar-sep" />
        <NavLink to="/talent" className="pbar-link"><Logo size={16} product="talent" />Talent-IQ<span className="pbar-sub">Verified hiring</span></NavLink>
        <NavLink to="/skilliq" className="pbar-link"><Logo size={16} product="skill" />SkillIQ<span className="pbar-sub">Find collaborators nearby</span></NavLink>
        <span className="grow" />
        <NavLink to="/portal" className="pbar-link"><LayoutGrid width={14} />All workspaces</NavLink>
      </div>
    </div>
  )
}
