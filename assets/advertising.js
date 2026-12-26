(()=>{
  const f=document.getElementById("ad-form");if(!f)return;
  const $=id=>document.getElementById(id),out=$("ad-text"),status=$("ad-status");
  const label=n=>f.elements[n].selectedOptions[0].textContent;
  const build=()=>{out.value=["سلام، برای آگهی در نیما داینر پیام می‌دهم.","هدف: "+label("goal"),"گزینه: "+label("choice"),"محصول یا خدمت: "+(f.elements.what.value.trim()||"(بنویسید)"),"محتوا: "+label("ready"),"زمان: "+label("when")].join("\n")};
  f.elements.goal.addEventListener("change",()=>{f.elements.choice.value={0:"launch",1:"month",2:"launch"}[f.elements.goal.selectedIndex]});
  f.elements.choice.value="launch";
  f.addEventListener("input",build);f.addEventListener("change",build);f.addEventListener("submit",e=>e.preventDefault());
  document.querySelectorAll("[data-ad]").forEach(a=>a.addEventListener("click",()=>{f.elements.choice.value=a.dataset.ad;build()}));
  $("ad-send").addEventListener("click",()=>{
    if(!f.elements.what.value.trim()){status.textContent="بنویسید چه چیزی را تبلیغ می‌کنید.";f.elements.what.focus();return}
    build();
    const copied=navigator.clipboard?navigator.clipboard.writeText(out.value):Promise.reject();
    window.open("https://t.me/nimaafsharnaderi?text="+encodeURIComponent(out.value),"_blank","noopener");
    copied.then(()=>{status.textContent="پیام کپی شد. اگر در تلگرام دیده نمی‌شود، همان‌جا بچسبانید و بفرستید."},()=>{out.focus();out.select();status.textContent="کپی خودکار نشد. متن بالا را کپی کنید و در تلگرام بفرستید."});
  });
  build();
})();
