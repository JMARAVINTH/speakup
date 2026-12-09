/*
 * SpeakUp – Android bridge.
 * The web app talks to "capabilities" through window.claude.use(name).
 * Inside the Android app this file provides the phone's voice features
 * (platform.js adds sign-in, cloud data and AI on top):
 *   tts        -> @capacitor-community/text-to-speech (Android voices, works offline)
 *   dictation  -> @capacitor-community/speech-recognition (Android speech-to-text)
 * Plus phone-only extras on window.SpeakupNative: daily reminder notifications,
 * opening WhatsApp / mail / SMS apps, and the Android back button.
 */
(function () {
  var C = window.Capacitor;
  var native = !!(C && C.isNativePlatform && C.isNativePlatform());
  window.SPEAKUP_NATIVE = native;
  if (!native) return;

  var reg = function (n) { return C.registerPlugin(n); };
  var TTS = reg('TextToSpeech');
  var SR = reg('SpeechRecognition');
  var LN = reg('LocalNotifications');
  var App = reg('App');


  /* ---------- Text to speech ---------- */
  var tts = {
    speak: async function (text, o) {
      o = o || {};
      await TTS.speak({ text: String(text), lang: 'en-US', rate: o.rate || 1, pitch: 1, volume: 1, category: 'playback' });
    },
    stop: function () { return TTS.stop(); }
  };

  /* ---------- Speech to text (dictation) ---------- */
  var onP = null, onF = null, onS = null, last = '', listening = false;
  function finish(reason) {
    if (!listening) return;
    listening = false;
    var t = last; last = '';
    if (t && onF) onF({ text: t });
    if (onS) onS({ state: 'idle', reason: reason });
  }
  var dictation = {
    onPartial: function (f) { onP = f; },
    onFinal: function (f) { onF = f; },
    onState: function (f) { onS = f; },
    start: async function () {
      var a = await SR.available().catch(function () { return { available: false }; });
      if (!a.available) throw { code: 'unavailable', message: 'Speech recognition is not available. Install/enable the Google app.' };
      var p = await SR.checkPermissions();
      if (p.speechRecognition !== 'granted') {
        p = await SR.requestPermissions();
        if (p.speechRecognition !== 'granted') throw { code: 'not_granted' };
      }
      last = '';
      await SR.removeAllListeners();
      await SR.addListener('partialResults', function (d) {
        var t = (d.matches || [])[0] || '';
        if (!t) return;
        last = t;
        if (onP) onP({ text: t });
      });
      await SR.addListener('listeningState', function (d) {
        if (d.status === 'stopped') finish('stopped');
      });
      listening = true;
      if (onS) onS({ state: 'listening' });
      SR.start({ language: 'en-US', maxResults: 1, partialResults: true, popup: false })
        .catch(function () { finish('error'); });
    },
    stop: async function () {
      try { await SR.stop(); } catch (e) {}
      finish('stopped');
    }
  };

  /* ---------- Phone extras ---------- */
  var NUDGES = [
    'Five minutes of speaking today keeps your streak alive.',
    'Your next interview could be in English — practise one answer now.',
    'Quick stand-up practice? Tell the AI what you did yesterday.',
    'Review your vocabulary cards — it takes 2 minutes.',
    'Speak, don\'t just read. Open SpeakUp and talk for 5 minutes.'
  ];
  window.SpeakupNative = {
    syncReminders: async function (times) {
      try {
        var p = await LN.checkPermissions();
        if (p.display !== 'granted') {
          p = await LN.requestPermissions();
          if (p.display !== 'granted') return 'denied';
        }
        var pend = await LN.getPending();
        if (pend.notifications && pend.notifications.length) {
          await LN.cancel({ notifications: pend.notifications.map(function (n) { return { id: n.id }; }) });
        }
        if (!times.length) return 'ok';
        await LN.schedule({
          notifications: times.map(function (t, i) {
            var hm = t.split(':').map(Number);
            return {
              id: 100 + i,
              title: 'Time to speak English',
              body: NUDGES[i % NUDGES.length],
              schedule: { on: { hour: hm[0], minute: hm[1] }, allowWhileIdle: true },
              extra: { route: 'talk' }
            };
          })
        });
        return 'ok';
      } catch (e) { console.warn('reminders', e); return 'error'; }
    },
    open: function (url) { window.location.href = url; }
  };

  LN.addListener('localNotificationActionPerformed', function () { location.hash = 'talk'; }).catch(function () {});

  App.addListener('backButton', function (ev) {
    var h = (location.hash || '#home').slice(1);
    if (h && h !== 'home') {
      if (ev && ev.canGoBack) history.back(); else location.hash = 'home';
    } else {
      App.exitApp();
    }
  }).catch(function () {});

  // Links that would open a new tab: hand them to Android (browser, WhatsApp, Calendar…)
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[target="_blank"]');
    if (!a) return;
    e.preventDefault();
    window.location.href = a.href;
  }, true);

  // Picked up by platform.js, which provides window.claude for the app.
  window.SpeakupNativeCaps = { tts: tts, dictation: dictation };
})();
