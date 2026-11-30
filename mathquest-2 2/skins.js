/* MathQuest — astronaut skins and the mascot drawing.
   The mascot is inline SVG, recoloured per skin, so there are no image files
   and it stays crisp at any size. */
(function (MQ) {
  'use strict';

  MQ.skins = {
    list: [
      { id: 'classic', cost: 0,   suit: '#e8eeff', visor: '#5ad1ff', trim: '#ff9d6b', glow: '#5ad1ff' },
      { id: 'solar',   cost: 120, suit: '#ffe4c4', visor: '#ffb347', trim: '#ff6b3d', glow: '#ffb347' },
      { id: 'nebula',  cost: 200, suit: '#e6dcff', visor: '#c77dff', trim: '#7b5cff', glow: '#c77dff' },
      { id: 'emerald', cost: 260, suit: '#ddfff0', visor: '#3ddc97', trim: '#12b76a', glow: '#3ddc97' },
      { id: 'deep',    cost: 320, suit: '#cfd8ff', visor: '#2f6bff', trim: '#0b2a6b', glow: '#2f6bff' },
      { id: 'gold',    cost: 500, suit: '#fff3c4', visor: '#ffd166', trim: '#c98f00', glow: '#ffd166' }
    ],

    byId(id) {
      const all = this.list;
      for (let i = 0; i < all.length; i++) if (all[i].id === id) return all[i];
      return all[0];
    },

    name(id) { return MQ.i18n.tNested('skinName.' + id); },

    owned(id) { return MQ.store.data.skins.indexOf(id) !== -1; },

    income(id, cost) {
      const d = MQ.store.data;
      if (this.owned(id)) return { ok: false, reason: 'owned' };
      if (d.coins < cost) return { ok: false, reason: 'coins', short: cost - d.coins };
      d.coins -= cost;
      d.skins.push(id);
      d.skin = id;
      MQ.store.save();
      MQ.audio.play('coin');
      return { ok: true };
    },

    wear(id) {
      if (!this.owned(id)) return false;
      MQ.store.data.skin = id;
      MQ.store.save();
      MQ.audio.play('tap');
      return true;
    },

    /* size in px; returns an SVG string */
    svg(id, size) {
      const s = this.byId(id);
      const w = size || 120;
      return '' +
        '<svg viewBox="0 0 120 140" width="' + w + '" height="' + (w * 140 / 120) + '" role="img" aria-hidden="true">' +
          '<defs>' +
            '<radialGradient id="glow-' + s.id + '" cx="50%" cy="45%" r="50%">' +
              '<stop offset="0%" stop-color="' + s.glow + '" stop-opacity=".55"/>' +
              '<stop offset="100%" stop-color="' + s.glow + '" stop-opacity="0"/>' +
            '</radialGradient>' +
          '</defs>' +
          '<ellipse cx="60" cy="64" rx="54" ry="56" fill="url(#glow-' + s.id + ')"/>' +
          /* backpack */
          '<rect x="34" y="46" width="52" height="46" rx="14" fill="' + s.trim + '" opacity=".55"/>' +
          /* legs */
          '<rect x="44" y="96" width="12" height="26" rx="6" fill="' + s.suit + '"/>' +
          '<rect x="64" y="96" width="12" height="26" rx="6" fill="' + s.suit + '"/>' +
          '<rect x="40" y="118" width="20" height="10" rx="5" fill="' + s.trim + '"/>' +
          '<rect x="60" y="118" width="20" height="10" rx="5" fill="' + s.trim + '"/>' +
          /* arms */
          '<rect x="22" y="56" width="12" height="34" rx="6" fill="' + s.suit + '"/>' +
          '<rect x="86" y="56" width="12" height="34" rx="6" fill="' + s.suit + '"/>' +
          /* body */
          '<rect x="32" y="48" width="56" height="56" rx="20" fill="' + s.suit + '"/>' +
          '<rect x="46" y="66" width="28" height="20" rx="8" fill="' + s.trim + '" opacity=".35"/>' +
          /* helmet */
          '<circle cx="60" cy="40" r="30" fill="' + s.suit + '"/>' +
          '<circle cx="60" cy="40" r="23" fill="' + s.visor + '"/>' +
          '<circle cx="60" cy="40" r="23" fill="none" stroke="' + s.trim + '" stroke-width="3"/>' +
          '<ellipse cx="50" cy="31" rx="7" ry="5" fill="#ffffff" opacity=".65" transform="rotate(-25 50 31)"/>' +
        '</svg>';
    },

    /* Small badge for the shop grid */
    swatch(id, size) {
      const s = this.byId(id);
      const w = size || 44;
      return '<svg viewBox="0 0 44 44" width="' + w + '" height="' + w + '" aria-hidden="true">' +
        '<circle cx="22" cy="22" r="21" fill="' + s.trim + '" opacity=".35"/>' +
        '<circle cx="22" cy="22" r="16" fill="' + s.suit + '"/>' +
        '<circle cx="22" cy="22" r="10" fill="' + s.visor + '"/>' +
      '</svg>';
    }
  };
})(window.MQ = window.MQ || {});
