import { useMemo, useState } from 'react'
import ApplicantTable, { getEffectiveApplicantStatus } from '../components/ApplicantTable'
import DashboardLayout from '../components/DashboardLayout'
import FormErrorPopup from '../components/FormErrorPopup'
import { useDashboardData } from '../hooks/useDashboardData'
import { createApplicant, createInterviewRound, deleteApplicant } from '../services/api'

const formatDateTimeLocal = (value = new Date()) => {
	const date = value instanceof Date ? value : new Date(value)
	const pad = (number) => String(number).padStart(2, '0')
	return `${pad(date.getDate())}-${pad(date.getMonth() + 1)}-${date.getFullYear()} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

const getApplicantSortTime = (applicant) => {
	const sortDate =
		applicant.latestRoundAt ||
		applicant.lastActivity ||
		applicant.dateOfApplication ||
		applicant.createdAt;

	const parsedDate = new Date(sortDate)

	return Number.isNaN(parsedDate.getTime()) ? Number.MAX_SAFE_INTEGER : parsedDate.getTime()
}

function ApplicantsPage() {
	const { applicants, interviewers, rounds, interviewTypes, roles, error, lastSynced, refresh } = useDashboardData()
	const availableInterviewers = useMemo(
		() => interviewers.filter((interviewer) => String(interviewer.status || '').toLowerCase() === 'available'),
		[interviewers],
	)
	const [viewMode, setViewMode] = useState('active') // 'active' or 'archived'
	const [applicantSortMode, setApplicantSortMode] = useState('oldest-activity')
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
	const [isRoundDialogOpen, setIsRoundDialogOpen] = useState(false)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [isSubmittingRound, setIsSubmittingRound] = useState(false)
	const [deletingApplicantId, setDeletingApplicantId] = useState('')
	const [formError, setFormError] = useState('')
	const [formMessage, setFormMessage] = useState('')
	const [roundFormError, setRoundFormError] = useState('')
	const [roundFormMessage, setRoundFormMessage] = useState('')
	const [selectedApplicant, setSelectedApplicant] = useState(null)
	const [formValues, setFormValues] = useState(() => ({
		id: `APP-${Date.now()}`,
		name: '',
		email: '',
		linkedin: '',
		role: roles?.[0]?.name || '',
		source: 'Website',
		experience: '',
	}))
	const [roundFormValues, setRoundFormValues] = useState(() => ({
		interviewer: '',
		roundNumber: 1,
		roundName: 'Round 1',
		scheduledAt: formatDateTimeLocal(),
	}))

	const activeApplicants = useMemo(() => {
		return applicants.filter(app => {
			const status = getEffectiveApplicantStatus(app).toLowerCase()
			return status !== 'offered' && status !== 'rejected'
		})
	}, [applicants])

	const archivedApplicants = useMemo(() => {
		return applicants.filter(app => {
			const status = getEffectiveApplicantStatus(app).toLowerCase()
			return status === 'offered' || status === 'rejected'
		})
	}, [applicants])

	const filteredApplicants = useMemo(() => {
		return viewMode === 'archived' ? archivedApplicants : activeApplicants
	}, [viewMode, activeApplicants, archivedApplicants])

	const sortedApplicants = useMemo(() => {
        const applicantsCopy = [...filteredApplicants]

        if (applicantSortMode === 'newest-activity') {
            return applicantsCopy.sort((left, right) => getApplicantSortTime(right) - getApplicantSortTime(left))
        }

        if (applicantSortMode === 'newest-created') {
            return applicantsCopy.sort((left, right) => {
                const leftCreatedAt = getApplicantSortTime({ dateOfApplication: left.dateOfApplication, createdAt: left.createdAt })
                const rightCreatedAt = getApplicantSortTime({ dateOfApplication: right.dateOfApplication, createdAt: right.createdAt })
                return rightCreatedAt - leftCreatedAt
            })
        }

        return applicantsCopy.sort((left, right) => getApplicantSortTime(left) - getApplicantSortTime(right))
    }, [filteredApplicants, applicantSortMode])


	const openCreateDialog = () => {
		setFormError('')
		setFormMessage('')
		setFormValues(prev => ({
			...prev,
			role: prev.role || roles?.[0]?.name || ''
		}))
		setIsCreateDialogOpen(true)
	}

	const openCreateRoundDialog = (applicant) => {
		const nextRoundNumber = (applicant.currentRound || 0) + 1

		setSelectedApplicant(applicant)
		setRoundFormError('')
		setRoundFormMessage('')
		setRoundFormValues({
			interviewer: availableInterviewers[0]?._id || '',
			roundNumber: nextRoundNumber,
			roundName: interviewTypes[0]?.name || '',
			scheduledAt: formatDateTimeLocal(),
		})
		setIsRoundDialogOpen(true)
	}

	const closeCreateDialog = () => {
		if (isSubmitting) return

		setIsCreateDialogOpen(false)
		setFormError('')
		setFormMessage('')
	}

	const closeCreateRoundDialog = () => {
		if (isSubmittingRound) return

		setIsRoundDialogOpen(false)
		setSelectedApplicant(null)
		setRoundFormError('')
		setRoundFormMessage('')
	}

	const handleFieldChange = (field) => (event) => {
		setFormValues((currentValues) => ({
			...currentValues,
			[field]: event.target.value,
		}))
	}

	const handleRoundFieldChange = (field) => (event) => {
		setRoundFormValues((currentValues) => ({
			...currentValues,
			[field]: event.target.value,
		}))
	}

	const resetForm = () => {
		setFormValues({
			id: `APP-${Date.now()}`,
			name: '',
			email: '',
			linkedin: '',
			role: roles?.[0]?.name || '',
			source: 'Website',
			experience: '',
		})
	}

	const handleCreateRound = async (event) => {
        event.preventDefault()
        if (!selectedApplicant) return

        setRoundFormError('')
        setRoundFormMessage('')
        setIsSubmittingRound(true)

        try {
            const [datePart, timePart] = roundFormValues.scheduledAt.split(' ');
            const [day, month, year] = datePart.split('-').map(Number);
            const [hours, minutes] = timePart.split(':').map(Number);

            const parsedDate = new Date(year, month - 1, day, hours, minutes);
            const now = new Date();

            // Direct comparison in local timezone context
            // If it's scheduled for later today or a future date, it's 'Scheduled'
            const targetStatus = 'Scheduled'; 

            await createInterviewRound({
                applicant: selectedApplicant._id,
                interviewer: roundFormValues.interviewer,
                roundNumber: Number(roundFormValues.roundNumber),
                roundName: roundFormValues.roundName,
                status: targetStatus,
                feedback: '',
                // Pass the true local time string so your server doesn't deal with wonky shifted time conversions
                scheduledAt: parsedDate.toISOString(), 
            })
            setRoundFormMessage('Interview round created successfully.')
            setIsRoundDialogOpen(false)
            setSelectedApplicant(null)
            await refresh()
        } catch (requestError) {
            setRoundFormError(requestError?.response?.data?.message || requestError.message || 'Unable to create interview round.')
        } finally {
            setIsSubmittingRound(false)
        }
    }

	const handleCreateApplicant = async (event) => {
		event.preventDefault()
		setFormError('')
		setFormMessage('')
		setIsSubmitting(true)

		try {
			await createApplicant({
				...formValues,
				experience: String(formValues.experience).trim(),
			})
			resetForm()
			setIsCreateDialogOpen(false)
			setFormMessage('Applicant created successfully.')
			await refresh()
		} catch (requestError) {
			setFormError(requestError?.response?.data?.message || requestError.message || 'Unable to create applicant.')
		} finally {
			setIsSubmitting(false)
		}
	}

	const handleDeleteApplicant = async (applicant) => {
		const applicantName = applicant.name || applicant.fullName || 'this applicant'
		const confirmed = window.confirm(`Delete ${applicantName}? This cannot be undone.`)

		if (!confirmed) return

		setDeletingApplicantId(applicant._id)
		setFormError('')
		setFormMessage('')

		try {
			await deleteApplicant(applicant._id)
			setFormMessage('Applicant deleted successfully.')
			await refresh()
		} catch (requestError) {
			setFormError(requestError?.response?.data?.message || requestError.message || 'Unable to delete applicant.')
		} finally {
			setDeletingApplicantId('')
		}
	}

	return (
		<DashboardLayout
			applicants={applicants}
			applicantsCount={applicants.length}
			interviewersCount={interviewers.length}
			roundsCount={rounds.length}
			lastSynced={lastSynced}
			error={error}
		>
			<section className="applicants-toolbar">
				<div>
					<h2>{viewMode === 'archived' ? 'Archived Applicants' : 'Applicants'}</h2>
					<p>{viewMode === 'archived' ? 'View details of offered and rejected applicants.' : 'Create new applicants or remove existing ones from this view.'}</p>
				</div>
				{viewMode === 'active' && (
					<button type="button" className="hero-button applicants-create-button" onClick={openCreateDialog}>
						Create Applicant
					</button>
				)}
			</section>

			{formMessage ? <p className="results-message results-message--success">{formMessage}</p> : null}
			{formError && !isCreateDialogOpen ? <p className="results-message results-message--error">{formError}</p> : null}

			<div className="applicants-filter-bar" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(0, 0, 0, 0.05)', paddingBottom: '8px' }}>
				<div className="applicants-tabs" style={{ display: 'flex', gap: '8px' }}>
					<button 
						type="button" 
						className={`tab-button ${viewMode === 'active' ? 'active' : ''}`}
						onClick={() => setViewMode('active')}
					>
						Active ({activeApplicants.length})
					</button>
					<button 
						type="button" 
						className={`tab-button ${viewMode === 'archived' ? 'active' : ''}`}
						onClick={() => setViewMode('archived')}
					>
						Archived ({archivedApplicants.length})
					</button>
				</div>
				<label>
					<span>Sort applicants</span>
					<select value={applicantSortMode} onChange={(event) => setApplicantSortMode(event.target.value)}>
						<option value="oldest-activity">Waiting longest</option>
						<option value="newest-activity">Recently updated</option>
						<option value="newest-created">Newest applicants</option>
					</select>
				</label>
			</div>

			<ApplicantTable
				applicants={sortedApplicants}
				onDeleteApplicant={handleDeleteApplicant}
				deletingApplicantId={deletingApplicantId}
				onCreateRound={openCreateRoundDialog}
				title={viewMode === 'archived' ? 'Archived Applicants' : 'Applicants'}
			/>

			{isCreateDialogOpen ? (
				<div className="modal-backdrop" role="presentation" onClick={closeCreateDialog}>
					<FormErrorPopup message={formError} onClose={() => setFormError('')} />
					<div
						className="modal-card"
						role="dialog"
						aria-modal="true"
						aria-labelledby="create-applicant-title"
						onClick={(event) => event.stopPropagation()}
					>
						<div className="modal-header">
							<div>
								<p className="modal-kicker">Applicants</p>
								<h3 id="create-applicant-title">Create Applicant</h3>
							</div>
							<button type="button" className="modal-close-button" onClick={closeCreateDialog}>
								Close
							</button>
						</div>

						<form className="applicant-form" onSubmit={handleCreateApplicant}>
							<label>
								<span className="required-label">Applicant ID</span>
								<input type="text" value={formValues.id} onChange={handleFieldChange('id')} required />
							</label>
							<label>
								<span className="required-label">Name</span>
								<input type="text" value={formValues.name} onChange={handleFieldChange('name')} required />
							</label>
							<label>
								<span className="required-label">Email</span>
								<input type="email" value={formValues.email} onChange={handleFieldChange('email')} required />
							</label>
							<label>
								<span>LinkedIn</span>
								<input type="url" value={formValues.linkedin} onChange={handleFieldChange('linkedin')} placeholder="https://www.linkedin.com/in/..." />
							</label>
							<label>
								<span className="required-label">Role</span>
								<select
									value={formValues.role}
									onChange={handleFieldChange('role')}
									required
								>
									{roles && roles.length > 0 ? (
										roles.map((roleObj) => (
											<option key={roleObj._id || roleObj.id} value={roleObj.name}>
												{roleObj.name}
											</option>
										))
									) : (
										<option value="">No roles available</option>
									)}
								</select>
							</label>
							<label>
								<span className="required-label">Source</span>
								<select
									value={formValues.source}
									onChange={handleFieldChange('source')}
									required
								>
									<option value="Direct">Direct</option>
									<option value="Referral">Referral</option>
									<option value="LinkedIn">LinkedIn</option>
									<option value="3rd Party">3rd Party</option>
								</select>
							</label>
							<label>
								<span className="required-label">Experience</span>
								<input type="text" value={formValues.experience} onChange={handleFieldChange('experience')} placeholder="e.g. 3 years" required />
							</label>

							<div className="applicant-form-actions">
								<button type="button" className="table-action-button" onClick={closeCreateDialog} disabled={isSubmitting}>
									Cancel
								</button>
								<button type="submit" className="hero-button" disabled={isSubmitting}>
									{isSubmitting ? 'Creating...' : 'Save Applicant'}
								</button>
							</div>
						</form>
					</div>
				</div>
			) : null}

			{isRoundDialogOpen && selectedApplicant ? (
				<div className="modal-backdrop" role="presentation" onClick={closeCreateRoundDialog}>
					<div
						className="modal-card"
						role="dialog"
						aria-modal="true"
						aria-labelledby="create-round-title"
						onClick={(event) => event.stopPropagation()}
					>
						<div className="modal-header">
							<div>
								<p className="modal-kicker">Applicants</p>
								<h3 id="create-round-title">Create Interview Round</h3>
							</div>
							<button type="button" className="modal-close-button" onClick={closeCreateRoundDialog}>
								Close
							</button>
						</div>

						{roundFormMessage ? <p className="results-message results-message--success">{roundFormMessage}</p> : null}
						<FormErrorPopup message={roundFormError} onClose={() => setRoundFormError('')} />
						{availableInterviewers.length === 0 ? (
							<p className="results-message results-message--error">
								No available interviewers right now. Please wait until one becomes available.
							</p>
						) : null}
						{interviewTypes.length === 0 ? (
							<p className="results-message results-message--error">
								No interview types found. Please create an interview type before creating a round.
							</p>
						) : null}

						<form className="applicant-form" onSubmit={handleCreateRound}>
							<label>
								<span>Applicant Name</span>
								<input type="text" value={selectedApplicant.name || ''} readOnly />
							</label>
							<label>
								<span>Role</span>
								<input type="text" value={selectedApplicant.role || ''} readOnly />
							</label>
							<label>
								<span>Round Number</span>
								<input type="number" value={roundFormValues.roundNumber} readOnly />
							</label>
							<label>
								<span className="required-label">Round</span>
								<select value={roundFormValues.roundName} onChange={handleRoundFieldChange('roundName')} required>
									{interviewTypes.length === 0 ? (
										<option value="">No interview types</option>
									) : (
										interviewTypes.map((interviewType) => (
											<option key={interviewType._id} value={interviewType.name}>
												{interviewType.name}
											</option>
										))
									)}
								</select>
							</label>
							<label>
								<span className="required-label">Interviewer</span>
								<select className="results-status-select" value={roundFormValues.interviewer} onChange={handleRoundFieldChange('interviewer')} required>
									{availableInterviewers.length === 0 ? (
										<option value="">No available interviewers</option>
									) : (
										availableInterviewers.map((interviewer) => (
											<option key={interviewer._id} value={interviewer._id}>
												{interviewer.name} - {interviewer.role}
											</option>
										))
									)}
								</select>
							</label>
							<label>
								<span className="required-label">Scheduled At</span>
								<input
									type="text"
									value={roundFormValues.scheduledAt}
									onChange={handleRoundFieldChange('scheduledAt')}
									placeholder="DD-MM-YYYY HH:mm"
									required
								/>
							</label>

							<div className="applicant-form-actions">
								<button type="button" className="table-action-button" onClick={closeCreateRoundDialog} disabled={isSubmittingRound}>
									Cancel
								</button>
								<button type="submit" className="hero-button" disabled={isSubmittingRound || availableInterviewers.length === 0 || interviewTypes.length === 0}>
									{isSubmittingRound ? 'Creating...' : 'Save Round'}
								</button>
							</div>
						</form>
					</div>
				</div>
			) : null}
		</DashboardLayout>
	)
}

export default ApplicantsPage
