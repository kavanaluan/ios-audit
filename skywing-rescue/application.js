System.register([], function (_export, _context) {
  "use strict";

  var Application;
  function _typeof(o) { "@babel/helpers - typeof"; return _typeof = "function" == typeof Symbol && "symbol" == typeof Symbol.iterator ? function (o) { return typeof o; } : function (o) { return o && "function" == typeof Symbol && o.constructor === Symbol && o !== Symbol.prototype ? "symbol" : typeof o; }, _typeof(o); }
  function _classCallCheck(instance, Constructor) { if (!(instance instanceof Constructor)) { throw new TypeError("Cannot call a class as a function"); } }
  function _defineProperties(target, props) { for (var i = 0; i < props.length; i++) { var descriptor = props[i]; descriptor.enumerable = descriptor.enumerable || false; descriptor.configurable = true; if ("value" in descriptor) descriptor.writable = true; Object.defineProperty(target, _toPropertyKey(descriptor.key), descriptor); } }
  function _createClass(Constructor, protoProps, staticProps) { if (protoProps) _defineProperties(Constructor.prototype, protoProps); if (staticProps) _defineProperties(Constructor, staticProps); Object.defineProperty(Constructor, "prototype", { writable: false }); return Constructor; }
  function _toPropertyKey(arg) { var key = _toPrimitive(arg, "string"); return typeof key === "symbol" ? key : String(key); }
  function _toPrimitive(input, hint) { if (_typeof(input) !== "object" || input === null) return input; var prim = input[Symbol.toPrimitive]; if (prim !== undefined) { var res = prim.call(input, hint || "default"); if (_typeof(res) !== "object") return res; throw new TypeError("@@toPrimitive must return a primitive value."); } return (hint === "string" ? String : Number)(input); }
  return {
    setters: [],
    execute: function () {
      _export("Application", Application = /*#__PURE__*/function () {
        function Application() {
          _classCallCheck(this, Application);
        }
        _createClass(Application, [{
          key: "init",
          value: function init(engine) {
            this.engine = engine;
            // Load the original Cocos imports and textures in one trip to the CDN.
            return window.flightPack.then(async function (pack) {
              if (!pack) throw new Error('Download failed');
              const size = new DataView(await pack.slice(0, 4).arrayBuffer()).getUint32(0, true);
              const files = JSON.parse(await pack.slice(4, 4 + size).text());
              const urls = new Map();
              let start = 4 + size;
              for (const [path, length, type] of files) {
                const bytes = pack.slice(start, start + length, type);
                urls.set(new URL(path, document.baseURI).href, URL.createObjectURL(bytes));
                start += length;
              }
              if (start !== pack.size) throw new Error('Incomplete download');
              engine.assetManager.transformPipeline.append(function (task) {
                task.output = task.input;
                for (const item of task.input) {
                  const url = urls.get(new URL(item.url, document.baseURI).href);
                  if (url) item.url = url;
                }
                return null;
              });
              delete window.flightPack;
            }).catch(function (error) {
              const retry = document.createElement('button');
              retry.textContent = 'Try again';
              retry.style.cssText = 'padding:12px 24px;background:#ffe176;color:#173553;border:0;border-radius:8px;font:bold 18px sans-serif;cursor:pointer';
              retry.onclick = () => location.reload();
              document.getElementById('skywing-loading').replaceChildren(retry);
              throw error;
            });
          }
        }, {
          key: "start",
          value: function start() {
            var _this$engine = this.engine,
              game = _this$engine.game,
              DebugMode = _this$engine.DebugMode;
            return game.init({
              debugMode: false ? DebugMode.INFO : DebugMode.ERROR,
              settingsPath: 'src/settings.json',
              overrideSettings: {
                // The page already covers actual loading. Do not delay scene startup.
                splashScreen: {
                  totalTime: 0
                },
                profiling: {
                  showFPS: false
                }
              }
            }).then(function () {
              return game.run();
            });
          }
        }]);
        return Application;
      }());
    }
  };
});