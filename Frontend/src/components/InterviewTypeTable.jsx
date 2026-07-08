function InterviewTypeTable({ interviewTypes }) {
	return (
		<section>
			<h2>Interview Types</h2>
			<table>
				<thead>
					<tr>
						<th>Name</th>
						<th>Type</th>
						<th>Duration</th>
					</tr>
				</thead>
				<tbody>
					{interviewTypes.map((interviewType) => (
						<tr key={interviewType._id}>
							<td>{interviewType.name || 'N/A'}</td>
							<td>{interviewType.type || 'N/A'}</td>
							<td>{interviewType.duration ? `${interviewType.duration} minutes` : 'N/A'}</td>
						</tr>
					))}
				</tbody>
			</table>
		</section>
	)
}

export default InterviewTypeTable
