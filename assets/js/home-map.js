// Keep the pinned CDN URLs, SRI and crossorigin settings on both requests.
(function () {
  var pending;
  function load(id, attr) {
    var src = document.getElementById(id);
    var node = document.createElement(src.localName);
    node.crossOrigin = src.crossOrigin;
    node.integrity = src.integrity;
    if (attr === 'href') node.rel = 'stylesheet';
    return new Promise(function (resolve, reject) {
      node.onload = resolve;
      node.onerror = reject;
      node[attr] = src.dataset[attr];
      document.head.append(node);
    });
  }
  window.loadHomeMap = function () {
    if (!pending) pending = Promise.all([
      load('leaflet-link', 'href'), load('leaflet-script', 'src')
    ]).then(function () { return !!window.L; }, function () {
      pending = null;
      return false;
    });
    return pending;
  };
})();
