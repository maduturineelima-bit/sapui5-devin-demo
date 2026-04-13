/* global document */
var gBusyDialog = new sap.m.BusyDialog();
sap.ui.define([
	"sap/ui/core/UIComponent",
	"sap/ui/Device",
	"com/bobs/BobBazaar/model/models",
	"com/bobs/BobBazaar/controller/ErrorHandler",
	"sap/ui/model/json/JSONModel",
	"sap/ui/model/odata/v2/ODataModel"
], function (UIComponent, Device, models, ErrorHandler, JSONModel, ODataModel) {
	"use strict";

	return UIComponent.extend("com.bobs.BobBazaar.Component", {

		metadata: {
			manifest: "json"
		},

		/**
		 * The component is initialized by UI5 automatically during the startup of the app and calls the init method once.
		 * In this function, the FLP and device models are set and the router is initialized.
		 * @public
		 * @override
		 */
		init: function () {
		
			// call the base component's init function
			UIComponent.prototype.init.apply(this, arguments);

			// initialize the error handler with the component
			this._oErrorHandler = new ErrorHandler(this);

			// set the device model
			this.setModel(models.createDeviceModel(), "device");
			// set the FLP model
			this.setModel(models.createFLPModel(), "FLP");
			this.setModel(new JSONModel(jQuery.sap.getModulePath("com.bobs.BobBazaar", "/model/offer.json")), "productOffer");
			
			if (sap.ushell.Container.getLogonSystem().getName() === "TF1" || sap.ushell.Container.getLogonSystem().getName() === "TF2") {
				var element = document.querySelector(".sapUiBody");
				element.classList.add("bgwatermark");
			}


			// create the views based on the url/hash
			this.getRouter().initialize();
            this.setModel(new JSONModel(),"paymentsDropdown"); // ME#69558 - Credit Card process for Returns & Credits (ZRE/ZCR) - 02/10/2021 - schindam
			
			this.setModel(new JSONModel({
				userData: {},
				customerData: {
					details: {},
					cart: {}
				},
				DD: {
						OrderTypes: [{
							type: "ZCR",
							desc: "Credit Memo Request"
						}, {
							type: "ZDR",
							desc: "Debit Memo Request"
						}, {
							type: "ZEMP",
							desc: "Employee Order"
						}, {
							type: "ZFD",
							desc: "Donation / FOC Order"
						}, {
							type: "ZGIF",
							desc: "Gift Card Order"
						}, {
							type: "ZOR",
							desc: "Standard Order"
						}, {
							type: "ZOR1",
							desc: "Commercial Order"
						}, {
							type: "ZPC",
							desc: "Outlet/Clearance Ord"
						}, {
							type: "ZQT",
							desc: "Quotation"
						}, {
							type: "ZRAC",
							desc: "Alternate Financing"
						}, {
							type: "ZRE",
							desc: "Returns"
						}, {
							type: "ZRP",
							desc: "Alt Financing Outlet"
						}, {
							type: "ZSD",
							desc: "Even Exchange"
						}, {
							type: "ZSV",
							desc: "Service / Part Order"
						}, {
							type: "ZSV1",
							desc: "Assembly Order"
						}, {
							type: "ZSVB",
							desc: "Billable Service"
						}, {
							type: "ZWEB",
							desc: "Web Order"
						}]
					}
			}), "data");
			
			var oExportCols = new JSONModel(jQuery.sap.getModulePath("com.bobs.BobBazaar", "/model/exportcols.json"));
			this.setModel(oExportCols, "exportCols");
		
			               

		},

		/**
		 * The component is destroyed by UI5 automatically.
		 * In this method, the ErrorHandler is destroyed.
		 * @public
		 * @override
		 */
		destroy: function () {
			this._oErrorHandler.destroy();
			// call the base component's destroy function
			UIComponent.prototype.destroy.apply(this, arguments);
		},
		// onWindowBeforeUnload: function(){
		// 	breakpoint;
		// },

		/**
		 * This method can be called to determine whether the sapUiSizeCompact or sapUiSizeCozy
		 * design mode class should be set, which influences the size appearance of some controls.
		 * @public
		 * @return {string} css class, either 'sapUiSizeCompact' or 'sapUiSizeCozy' - or an empty string if no css class should be set
		 */
		getContentDensityClass: function () {
			return "sapUiSizeCozy";
		},
				createXYZModel: function(){
			
		}

	});

});