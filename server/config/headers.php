<?php

/*
  But     : Liste des headers PHP
  Auteur  : Romain Benedetti
  Date    : 22.05.2025
  Version : v1.0
*/

header('Content-Type: application/json;charset=utf-8');
header("Access-Control-Allow-Origin: *"); // Garder pour les tests
//header("Access-Control-Allow-Origin: https://amok.emf-infopro-tpi.ch");
header('Access-Control-Allow-Methods: GET, POST, DELETE');
header('Access-Control-Allow-Credentials: true');