// script.js - updated

async function hashString(str){
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(str));
  return Array.from(new Uint8Array(buf)).map(b=>b.toString(16).padStart(2,"0")).join("");
}

async function saveUser(u,p){
  const users = JSON.parse(localStorage.getItem("gt_users")||"{}");
  users[u] = await hashString(p);
  localStorage.setItem("gt_users",JSON.stringify(users));
}

async function verifyUser(u,p){
  const users = JSON.parse(localStorage.getItem("gt_users")||"{}");
  if(!users[u]) return false;
  return users[u] === await hashString(p);
}

// default admin (hashed)
(async()=>{
  const users = JSON.parse(localStorage.getItem("gt_users")||"{}");
  if(!users.admin) await saveUser("admin","12345");
})();

document.addEventListener("DOMContentLoaded",()=>{
  // bootstrap modals
  const registerModal = new bootstrap.Modal(document.querySelector("#registerModal"));
  const forgotModal = new bootstrap.Modal(document.querySelector("#forgotModal"));
  const successModal = document.querySelector("#successModal") ? new bootstrap.Modal(document.querySelector("#successModal")) : null;

  // LOGIN
  const loginForm = document.querySelector("#loginForm");
  if(loginForm){
    loginForm.addEventListener("submit", async e=>{
      e.preventDefault();
      const u = document.querySelector("#username").value.trim();
      const p = document.querySelector("#password").value.trim();
      if(!u || !p){ alert("Please fill in username and password"); return; }

      // verify: either default admin or registered user
      if((u === "admin" && p === "12345") || await verifyUser(u,p)){
        // use jQuery Mobile navigation if available
        if(window.$ && $.mobile){
          // navigate to home.html (disable ajax to avoid conflicts)
          window.location.href = "home.html";
        } else {
          window.location = "home.html";
        }
      } else {
        alert("Invalid username or password");
      }
    });
  }

  // Continue as guest
  document.querySelector("#guestBtn")?.addEventListener("click",()=>{
    window.location = "home.html";
  });

  // Show register modal
  document.querySelector("#showRegister")?.addEventListener("click", e=>{
    e.preventDefault();
    registerModal.show();
  });

  // REGISTER
  const registerForm = document.querySelector("#registerForm");
  if(registerForm){
    registerForm.addEventListener("submit", async e=>{
      e.preventDefault();
      const u = document.querySelector("#regUsername").value.trim();
      const p = document.querySelector("#regPassword").value.trim();
      const p2 = document.querySelector("#regPassword2").value.trim();
      if(!u || !p || !p2){ alert("All fields required"); return; }
      if(p !== p2){ alert("Passwords do not match"); return; }

      const users = JSON.parse(localStorage.getItem("gt_users")||"{}");
      if(users[u]) { alert("Username already exists"); return; }

      await saveUser(u,p);
      alert("Registration successful! You can login now.");
      registerModal.hide();
    });
  }

  // FORGOT PASSWORD flow
  document.querySelector("#forgotLink")?.addEventListener("click", e=>{
    e.preventDefault();
    document.querySelector("#fp-step1").style.display = "block";
    document.querySelector("#fp-step2").style.display = "none";
    forgotModal.show();
  });

  document.querySelector("#fp-check")?.addEventListener("click", ()=>{
    const u = document.querySelector("#fp-username").value.trim();
    if(!u){ alert("Please enter username"); return; }
    const users = JSON.parse(localStorage.getItem("gt_users")||"{}");
    if(!users[u]) { alert("Username not found"); return; }
    // proceed to step 2
    document.querySelector("#fp-step1").style.display = "none";
    document.querySelector("#fp-step2").style.display = "block";
  });

  document.querySelector("#fp-reset")?.addEventListener("click", async ()=>{
    const u = document.querySelector("#fp-username").value.trim();
    const n = document.querySelector("#fp-newpass").value.trim();
    const c = document.querySelector("#fp-confpass").value.trim();
    if(!n || !c){ alert("Please enter new password and confirm"); return; }
    if(n !== c){ alert("Passwords do not match"); return; }
    await saveUser(u,n);
    alert("Password reset successfully");
    forgotModal.hide();
  });

  // BOOKING confirm button
  document.querySelector("#confirmBtn")?.addEventListener("click", ()=>{
    const name = document.querySelector("#fullname") ? document.querySelector("#fullname").value.trim() : "";
    const email = document.querySelector("#email") ? document.querySelector("#email").value.trim() : "";
    const phone = document.querySelector("#phone") ? document.querySelector("#phone").value.trim() : "";
    const dest = document.querySelector("#destination") ? document.querySelector("#destination").value : "";
    const date = document.querySelector("#travelDate") ? document.querySelector("#travelDate").value : "";
    const pax = document.querySelector("#pax") ? document.querySelector("#pax").value : "";

    // basic validation
    if(!name || !email || !phone || !date){
      alert("Please fill in all required fields.");
      return;
    }
    if(!email.includes("@") || email.length < 5){ alert("Please enter a valid email."); return; }
    if(phone.replace(/\D/g,"").length < 9){ alert("Invalid phone number."); return; }

    const summary = `
      <strong>Name:</strong> ${name}<br>
      <strong>Email:</strong> ${email}<br>
      <strong>Phone:</strong> ${phone}<br>
      <strong>Destination:</strong> ${dest}<br>
      <strong>Date:</strong> ${date}<br>
      <strong>Pax:</strong> ${pax}
    `;
    const bookingSummaryEl = document.querySelector("#bookingSummary");
    if(bookingSummaryEl) bookingSummaryEl.innerHTML = summary;

    if(successModal) successModal.show();

    // animate checkmark if present
    const path = document.querySelector("#checkPath");
    if(path){
      path.style.transition = "none";
      path.style.strokeDashoffset = "100";
      setTimeout(()=>{ path.style.transition = "stroke-dashoffset .5s ease"; path.style.strokeDashoffset = "0"; }, 200);
    }
  });

  // OPTIONAL: ensure date input cannot pick past date
  const dateInput = document.querySelector("#travelDate");
  if(dateInput){
    const today = new Date().toISOString().split('T')[0];
    dateInput.setAttribute('min', today);
  }
});
