var express = require('express');
var router = express.Router();
let { dataUser, dataRole } = require('../utils/data2');

// Helper: tìm role theo id
function getRoleById(id) {
  return dataRole.find(function (r) { return r.id === id; }) || null;
}

// GET /api/v1/users - Lấy tất cả users
router.get('/', function (req, res, next) {
  let result = dataUser.filter(function (e) { return !e.isDeleted; });
  res.send(result);
});

// GET /api/v1/users/:username - Lấy user theo username
router.get('/:username', function (req, res, next) {
  let username = req.params.username;
  let result = dataUser.find(function (e) {
    return e.username === username && !e.isDeleted;
  });
  if (result) {
    res.send(result);
  } else {
    res.status(404).send({ message: 'USERNAME NOT FOUND' });
  }
});

// POST /api/v1/users - Tạo user mới
router.post('/', function (req, res, next) {
  // Kiểm tra username đã tồn tại chưa
  let exists = dataUser.find(function (e) {
    return e.username === req.body.username;
  });
  if (exists) {
    return res.status(400).send({ message: 'USERNAME ALREADY EXISTS' });
  }

  // Kiểm tra roleId hợp lệ
  let role = getRoleById(req.body.roleId);
  if (!role) {
    return res.status(400).send({ message: 'ROLE ID NOT FOUND' });
  }

  let newUser = {
    username: req.body.username,
    password: req.body.password,
    email: req.body.email,
    fullName: req.body.fullName,
    avatarUrl: req.body.avatarUrl || 'https://i.sstatic.net/l60Hf.png',
    status: req.body.status !== undefined ? req.body.status : true,
    loginCount: 0,
    role: {
      id: role.id,
      name: role.name,
      description: role.description
    },
    creationAt: new Date(Date.now()),
    updatedAt: new Date(Date.now())
  };
  dataUser.push(newUser);
  res.send(newUser);
});

// PUT /api/v1/users/:username - Cập nhật user
router.put('/:username', function (req, res, next) {
  let username = req.params.username;
  let user = dataUser.find(function (e) {
    return e.username === username && !e.isDeleted;
  });
  if (!user) {
    return res.status(404).send({ message: 'USERNAME NOT FOUND' });
  }

  // Cập nhật roleId nếu có
  if (req.body.roleId !== undefined) {
    let role = getRoleById(req.body.roleId);
    if (!role) {
      return res.status(400).send({ message: 'ROLE ID NOT FOUND' });
    }
    user.role = { id: role.id, name: role.name, description: role.description };
  }

  // Cập nhật các field khác
  let updatableFields = ['password', 'email', 'fullName', 'avatarUrl', 'status'];
  for (const key of updatableFields) {
    if (req.body[key] !== undefined) {
      user[key] = req.body[key];
    }
  }
  user.updatedAt = new Date(Date.now());
  res.send(user);
});

// DELETE /api/v1/users/:username - Xóa mềm user
router.delete('/:username', function (req, res, next) {
  let username = req.params.username;
  let user = dataUser.find(function (e) {
    return e.username === username && !e.isDeleted;
  });
  if (!user) {
    return res.status(404).send({ message: 'USERNAME NOT FOUND' });
  }
  user.isDeleted = true;
  user.updatedAt = new Date(Date.now());
  res.send(user);
});

module.exports = router;
