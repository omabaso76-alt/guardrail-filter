document.getElementById("back").addEventListener("click", function () {
  if (history.length > 1) history.go(-2); else location.href = "about:blank";
});
