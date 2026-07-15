import { useState } from 'react'
import DashboardLayout from '../components/DashboardLayout'
import FormErrorPopup from '../components/FormErrorPopup'
import RoleTable from '../components/RoleTable'
import { useDashboardData } from '../hooks/useDashboardData'
import { createRole, deleteRole, updateRole } from '../services/api'

function RolesPage() {
	const { applicants, interviewers, rounds, roles, error, lastSynced, refresh } = useDashboardData()
	const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
	const [isSubmitting, setIsSubmitting] = useState(false)
	const [formError, setFormError] = useState('')
	const [formMessage, setFormMessage] = useState('')
	const [updatingRoleId, setUpdatingRoleId] = useState('')
	const [deletingRoleId, setDeletingRoleId] = useState('')
	const [formValues, setFormValues] = useState({
		name: '',
		type: '',
		hasOpening: 'true',
	})

	const openCreateDialog = () => {
		setFormError('')
		setFormMessage('')
		setIsCreateDialogOpen(true)
	}

	const closeCreateDialog = () => {
		if (isSubmitting) return

		setIsCreateDialogOpen(false)
		setFormError('')
		setFormMessage('')
	}

	const handleFieldChange = (field) => (event) => {
		setFormValues((currentValues) => ({
			...currentValues,
			[field]: event.target.value,
		}))
	}

	const resetForm = () => {
		setFormValues({
			name: '',
			type: '',
			hasOpening: 'true',
		})
	}

	const handleCreateRole = async (event) => {
		event.preventDefault()
		setFormError('')
		setFormMessage('')
		setIsSubmitting(true)

		try {
			await createRole({
				...formValues,
				hasOpening: formValues.hasOpening === 'true',
			})
			resetForm()
			setIsCreateDialogOpen(false)
			setFormMessage('Role created successfully.')
			await refresh()
		} catch (requestError) {
			setFormError(requestError?.response?.data?.message || requestError.message || 'Unable to create role.')
		} finally {
			setIsSubmitting(false)
		}
	}

	const handleToggleOpening = async (role, hasOpening) => {
		setFormError('')
		setFormMessage('')
		setUpdatingRoleId(role._id)

		try {
			await updateRole(role._id, { hasOpening })
			setFormMessage('Role opening updated successfully.')
			await refresh()
		} catch (requestError) {
			setFormError(requestError?.response?.data?.message || requestError.message || 'Unable to update role.')
		} finally {
			setUpdatingRoleId('')
		}
	}

	const handleDeleteRole = async (role) => {
		const confirmed = window.confirm(`Delete ${role.name || 'this role'}? This cannot be undone.`)

		if (!confirmed) return

		setFormError('')
		setFormMessage('')
		setDeletingRoleId(role._id)

		try {
			await deleteRole(role._id)
			setFormMessage('Role deleted successfully.')
			await refresh()
		} catch (requestError) {
			setFormError(requestError?.response?.data?.message || requestError.message || 'Unable to delete role.')
		} finally {
			setDeletingRoleId('')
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
					<h2>Roles</h2>
					<p>Create roles and mark whether each role currently has an opening.</p>
				</div>
				<button type="button" className="hero-button applicants-create-button" onClick={openCreateDialog}>
					Create Role
				</button>
			</section>

			{formMessage ? <p className="results-message results-message--success">{formMessage}</p> : null}
			{formError && !isCreateDialogOpen ? <p className="results-message results-message--error">{formError}</p> : null}

			<RoleTable
				roles={roles}
				onToggleOpening={handleToggleOpening}
				onDeleteRole={handleDeleteRole}
				updatingRoleId={updatingRoleId}
				deletingRoleId={deletingRoleId}
			/>

			{isCreateDialogOpen ? (
				<div className="modal-backdrop" role="presentation" onClick={closeCreateDialog}>
					<FormErrorPopup message={formError} onClose={() => setFormError('')} />
					<div
						className="modal-card"
						role="dialog"
						aria-modal="true"
						aria-labelledby="create-role-title"
						onClick={(event) => event.stopPropagation()}
					>
						<div className="modal-header">
							<div>
								<p className="modal-kicker">Roles</p>
								<h3 id="create-role-title">Create Role</h3>
							</div>
							<button type="button" className="modal-close-button" onClick={closeCreateDialog}>
								Close
							</button>
						</div>

						<form className="applicant-form" onSubmit={handleCreateRole}>
							<label>
								<span className="required-label">Name</span>
								<input type="text" value={formValues.name} onChange={handleFieldChange('name')} required />
							</label>
							<label>
								<span className="required-label">Type</span>
								<input type="text" value={formValues.type} onChange={handleFieldChange('type')} required />
							</label>
							<label>
								<span className="required-label">Opening</span>
								<select value={formValues.hasOpening} onChange={handleFieldChange('hasOpening')} required>
									<option value="true">True - Opening available</option>
									<option value="false">False - No opening</option>
								</select>
							</label>

							<div className="applicant-form-actions">
								<button type="button" className="table-action-button" onClick={closeCreateDialog} disabled={isSubmitting}>
									Cancel
								</button>
								<button type="submit" className="hero-button" disabled={isSubmitting}>
									{isSubmitting ? 'Creating...' : 'Save Role'}
								</button>
							</div>
						</form>
					</div>
				</div>
			) : null}
		</DashboardLayout>
	)
}

export default RolesPage
