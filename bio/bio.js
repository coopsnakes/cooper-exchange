// Shows an email address only after a click, so simple scrapers do not see it.
// <button data-user="(base64 name)" data-domain="(base64 domain)">Click to reveal email</button>
document.querySelectorAll("button[data-user]").forEach(function (btn) {
  btn.addEventListener("click", function () {
    var addr = atob(btn.dataset.user) + "@" + atob(btn.dataset.domain);
    var a = document.createElement("a");
    a.href = "mailto:" + addr;
    a.textContent = addr;
    a.className = "btn primary";
    btn.replaceWith(a);
    a.focus();
  });
});
