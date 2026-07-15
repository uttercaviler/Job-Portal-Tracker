import { Link, NavLink, useLocation } from 'react-router-dom'
import DashboardCard from './DashboardCard'

const navLinks = [
	{ to: '/', label: 'Home' },
	{ to: '/results', label: 'Results' },
	{ to: '/applicants', label: 'Applicants' },
	{ to: '/roles', label: 'Roles' },
	{ to: '/interviewers', label: 'Interviewers' },
	{ to: '/interview-types', label: 'Interview Types' },
	{ to: '/interview-rounds', label: 'Interview Rounds' },
]

const getApplicantStatusCounts = (applicants) => {
	return applicants.reduce(
		(counts, applicant) => {
			const status = String(applicant.effectiveStatus || applicant.status || '').toLowerCase()

			if (status === 'inprogress' || status === 'in-progress') counts.inProgress += 1
			if (status === 'offered') counts.offered += 1
			if (status === 'rejected') counts.rejected += 1

			return counts
		},
		{ inProgress: 0, offered: 0, rejected: 0 },
	)
}

function DashboardLayout({
	applicants = [],
	applicantsCount,
	interviewersCount,
	roundsCount,
	inProgressCount,
	offeredCount,
	rejectedCount,
	lastSynced,
	error,
	children,
}) {
	const statusCounts = getApplicantStatusCounts(applicants)
	const location = useLocation()
	const isHomePage = location.pathname === '/'

	return (
		<main className="dashboard-shell">
			<section className="topbar" aria-label="Primary navigation">
				<div className="brand-block">
					<div className="brand-mark" aria-hidden="true">
						<span />
						<span />
						<span />
						<span />
					</div>
					<div>
						<p className="brand-kicker">Job Portal Tracker</p>
					</div>
				</div>

				<nav className="topnav">
					{navLinks.map((link) => (
						<NavLink
							key={link.to}
							to={link.to}
							end={link.to === '/'}
							className={({ isActive }) =>
								isActive ? 'topnav-link active' : 'topnav-link'
							}
						>
							{link.label}
						</NavLink>
					))}
				</nav>
			</section>

			{isHomePage ? (
				<>
					<section className="notice-bar" aria-label="Status announcement">
						<p>
							Use the navigation menu above or below links to review all the applicants,
							interviewers, and interview rounds.
						</p>
					</section>

					<section className="hero-panel">
						<div className="hero-copy">
							<h1>Job Portal Tracker</h1>
							<p className="hero-description">
								Submit applications, prequalify candidates, and manage interview rounds
								with a clean workflow built for future expansion.
							</p>
							<Link to="/results" className="hero-button">
								Results
							</Link>
						</div>
						<div className="hero-visual" aria-label="Pipeline snapshot">
							<div className="hero-visual-header">
								<span>Pipeline Snapshot</span>
								<strong>{applicantsCount}</strong>
							</div>
							<div className="hero-pipeline">
								<div className="hero-pipeline-step">
									<span>Applicants</span>
									<strong>{applicantsCount}</strong>
								</div>
								<div className="hero-pipeline-step">
									<span>In Progress</span>
									<strong>{inProgressCount ?? statusCounts.inProgress}</strong>
								</div>
								<div className="hero-pipeline-step">
									<span>Offered</span>
									<strong>{offeredCount ?? statusCounts.offered}</strong>
								</div>
								<div className="hero-pipeline-step">
									<span>Rejected</span>
									<strong>{rejectedCount ?? statusCounts.rejected}</strong>
								</div>
							</div>
						</div>
					</section>

					<section className="dashboard-metrics" aria-label="Dashboard summary">
						<DashboardCard label="Applicants" value={applicantsCount} />
						<DashboardCard label="Interviewers" value={interviewersCount} />
						<DashboardCard label="Rounds" value={roundsCount} />
						<DashboardCard label="In Progress" value={inProgressCount ?? statusCounts.inProgress} />
						<DashboardCard label="Offered" value={offeredCount ?? statusCounts.offered} />
						<DashboardCard label="Rejected" value={rejectedCount ?? statusCounts.rejected} />
					</section>
				</>
			) : null}

			<p className="sync-note">Last synced: {lastSynced || 'just now'}</p>

			{error ? <p className="dashboard-error">{error}</p> : null}

			<section className="dashboard-panel">{children}</section>
		</main>
	)
}

export default DashboardLayout
