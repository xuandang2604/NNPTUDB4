var express = require('express');
var router = express.Router();
let { dataRole, dataUser } = require('../utils/data2');

// Helper: sinh ID mới dạng "rN"
function genRoleID() {
    let nums = dataRole.map(function (r) {
        return parseInt(r.id.replace('r', ''));
    });
    return 'r' + (Math.max(...nums) + 1);
}

// GET /api/v1/roles - Lấy tất cả roles
router.get('/', function (req, res, next) {
    let result = dataRole.filter(function (e) { return !e.isDeleted; });
    res.send(result);
});

// GET /api/v1/roles/:id - Lấy role theo id
router.get('/:id', function (req, res, next) {
    let id = req.params.id;
    let result = dataRole.find(function (e) {
        return e.id === id && !e.isDeleted;
    });
    if (result) {
        res.send(result);
    } else {
        res.status(404).send({ message: 'ROLE ID NOT FOUND' });
    }
});

// GET /api/v1/roles/:id/users - Lấy tất cả users thuộc role
router.get('/:id/users', function (req, res, next) {
    let id = req.params.id;
    let role = dataRole.find(function (e) {
        return e.id === id && !e.isDeleted;
    });
    if (!role) {
        return res.status(404).send({ message: 'ROLE ID NOT FOUND' });
    }
    let users = dataUser.filter(function (e) {
        return e.role.id === id && !e.isDeleted;
    });
    res.send(users);
});

// POST /api/v1/roles - Tạo role mới
router.post('/', function (req, res, next) {
    let newRole = {
        id: genRoleID(),
        name: req.body.name,
        description: req.body.description || '',
        creationAt: new Date(Date.now()),
        updatedAt: new Date(Date.now())
    };
    dataRole.push(newRole);
    res.send(newRole);
});

// PUT /api/v1/roles/:id - Cập nhật role
router.put('/:id', function (req, res, next) {
    let id = req.params.id;
    let role = dataRole.find(function (e) {
        return e.id === id && !e.isDeleted;
    });
    if (!role) {
        return res.status(404).send({ message: 'ROLE ID NOT FOUND' });
    }
    if (req.body.name !== undefined) role.name = req.body.name;
    if (req.body.description !== undefined) role.description = req.body.description;
    role.updatedAt = new Date(Date.now());
    res.send(role);
});

// DELETE /api/v1/roles/:id - Xóa mềm role
router.delete('/:id', function (req, res, next) {
    let id = req.params.id;
    let role = dataRole.find(function (e) {
        return e.id === id && !e.isDeleted;
    });
    if (!role) {
        return res.status(404).send({ message: 'ROLE ID NOT FOUND' });
    }
    role.isDeleted = true;
    role.updatedAt = new Date(Date.now());
    res.send(role);
});

module.exports = router;
