'use strict';
// Geeft de laatste stand uit de app aan de widget.
module.exports = {
  async getState({ homey }) {
    return homey.app.getState();
  },
};
