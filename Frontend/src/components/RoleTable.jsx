function RoleTable({ roles, onToggleOpening, onDeleteRole, updatingRoleId, deletingRoleId }) {
	return (
		<section>
			<h2>Roles</h2>
			<table>
				<thead>
					<tr>
						<th>Name</th>
						<th>Type</th>
						<th>Opening</th>
						<th className="applicant-actions-cell">Actions</th>
					</tr>
				</thead>
				<tbody>
					{roles.map((role) => (
						<tr key={role._id}>
							<td>{role.name || 'N/A'}</td>
							<td>{role.type || 'N/A'}</td>
							<td>
								<select
									className="results-status-select"
									value={role.hasOpening ? 'true' : 'false'}
									onChange={(event) => onToggleOpening(role, event.target.value === 'true')}
									disabled={updatingRoleId === role._id}
								>
									<option value="true">True</option>
									<option value="false">False</option>
								</select>
							</td>
							<td className="applicant-actions-cell">
								<button
									type="button"
									className="table-action-button table-action-button--danger"
									onClick={() => onDeleteRole(role)}
									disabled={deletingRoleId === role._id}
								>
									{deletingRoleId === role._id ? 'Deleting...' : 'Delete'}
								</button>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	)
}

export default RoleTable
