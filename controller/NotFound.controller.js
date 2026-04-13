sap.ui.define([
	"com/bobs/BobBazaar/controller/BaseController"
], function (BaseController) {
	"use strict";

	return BaseController.extend("com.bobs.BobBazaar.controller.NotFound", {
		onInit: function () {
			this.getOwnerComponent().getRouter().getRoute("notFound").attachPatternMatched(this._onRouteMatched, this);
		},
		_onRouteMatched: function (oEvent) {
			this.getModel("data").setProperty("/ROUTE", "notFound");
		},
		/**
		 * Navigates to the worklist when the link is pressed
		 * @public
		 */
		onLinkPressed: function () {
			this.getRouter().navTo("home", {}, true);
		}

	});

});