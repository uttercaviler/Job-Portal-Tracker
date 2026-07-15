const mongoose = require('mongoose');

const roleSchema = new mongoose.Schema(
	{
		name: {
			type: String,
			required: true,
			trim: true,
			unique: true,
		},
		type: {
			type: String,
			required: true,
			trim: true,
		},
		hasOpening: {
			type: Boolean,
			required: true,
			default: true,
		},
	},
	{
		timestamps: true,
	},
);

module.exports = mongoose.model('Role', roleSchema);
