const Role = require('../models/role');

exports.createRole = async (req, res) => {
	try {
		const role = await Role.create(req.body);
		res.status(201).json(role);
	} catch (error) {
		res.status(500).json({
			message: 'Error creating role',
			error: error.message,
		});
	}
};

exports.getRoles = async (req, res) => {
	try {
		const roles = await Role.find().sort({ createdAt: -1 });
		res.status(200).json(roles);
	} catch (error) {
		res.status(500).json({
			message: 'Error fetching roles',
			error: error.message,
		});
	}
};

exports.updateRole = async (req, res) => {
	try {
		const role = await Role.findByIdAndUpdate(req.params.id, req.body, {
			new: true,
			runValidators: true,
		});

		if (!role) {
			return res.status(404).json({
				message: 'Role not found',
			});
		}

		res.status(200).json(role);
	} catch (error) {
		res.status(500).json({
			message: 'Error updating role',
			error: error.message,
		});
	}
};

exports.deleteRole = async (req, res) => {
	try {
		const role = await Role.findByIdAndDelete(req.params.id);

		if (!role) {
			return res.status(404).json({
				message: 'Role not found',
			});
		}

		res.status(200).json({
			message: 'Role deleted successfully',
		});
	} catch (error) {
		res.status(500).json({
			message: 'Error deleting role',
			error: error.message,
		});
	}
};
