const bodyParser = require("body-parser");
const express = require("express");
const Users = require("../data/users");
const cookieParser = require('cookie-parser');
const VerifyToken = require('../middleware/token');
const UserModel = require('../data/users/users');
const scopes = require('../data/users/scopes');

// Em produção o frontend (Vercel) está noutro domínio: o cookie tem de ser SameSite=None e Secure
const isProd = process.env.NODE_ENV === 'production';
const cookieOptions = { httpOnly: true, sameSite: isProd ? 'none' : 'lax', secure: isProd };

function AuthRouter() {
  let router = express();

  router.use(bodyParser.json({ limit: "100mb" }));
  router.use(bodyParser.urlencoded({ limit: "100mb", extended: true }));

  // Registo público: cria sempre um utilizador normal (notMember).
  // Só é possível registar um admin se ainda não existir nenhum na base de dados.
  router.route("/register").post(async function (req, res) {
    try {
      const { name, email, password, age, address, country, isAdmin } = req.body || {};

      if (!name || !email || !password || !address || !country) {
        return res.status(400).send({ auth: false, message: "Preencha todos os campos obrigatórios." });
      }

      let role = { name: "user", scopes: [scopes.NonMember] };

      if (isAdmin === true || isAdmin === "true") {
        const admins = await UserModel.countDocuments({ "role.scopes": scopes.Admin });
        if (admins > 0) {
          return res.status(403).send({ auth: false, message: "Já existe um admin. Peça a um admin para criar a sua conta." });
        }
        role = { name: "admin", scopes: [scopes.Admin] };
      }

      const result = await Users.create({ name, email, password, age, address, country, role });
      const response = Users.createToken(result.user);

      res.cookie("token", response.token, cookieOptions);
      return res.status(200).send(response);
    } catch (err) {
      console.log("register error", err);
      if (err && err.code === 11000) {
        return res.status(409).send({ auth: false, message: "Esse nome ou email já está registado." });
      }
      return res.status(500).send({ auth: false, message: "Não foi possível criar a conta." });
    }
  });

  router.route("/login").post(function (req, res) {
    let body = req.body || {};

    return Users.findUser(body)
      .then((user) => Users.createToken(user))
      .then((response) => {
        // The httpOnly: true setting means that the cookie can’t be read using JavaScript but can still be sent back to the server in HTTP requests
        res.cookie("token", response.token, cookieOptions);
        res.status(200).send(response);
      })
      .catch((err) => {
        console.log("login error", err);
        res.status(401).send({ auth: false, message: "Nome ou password errados." });
      });
  });

  router.use(cookieParser()); // Adicionar esta verificação
  router.use(VerifyToken); // Adicionar esta verificação

  router.route("/logout").get(function (req, res, next) {
    // The httpOnly: true setting means that the cookie can’t be read using JavaScript but can still be sent back to the server in HTTP requests
    // MaxAge : It allows us to invalidate the cookie
    res.cookie("token", req.cookies.token, { ...cookieOptions, maxAge: 0 });

    res.status(200).send({ logout: true });
  });

  router.route("/me").get(function (req, res) {
    res.status(200).send({ auth: true, decoded: req.roleUser, id: req.id });
  });

  return router;
}

module.exports = AuthRouter;
