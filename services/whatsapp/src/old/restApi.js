// restApi.js
const express = require("express");

function init(app) {
  app.get("/health", (req, res) => res.status(200).send("ok"));
}

module.exports = { init };