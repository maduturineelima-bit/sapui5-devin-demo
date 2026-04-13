/*global location history */
sap.ui.define([
	"com/bobs/BobBazaar/controller/BaseController",
	"sap/ui/model/json/JSONModel",
	"sap/ui/core/routing/History",
	"com/bobs/BobBazaar/model/formatter",
	"sap/ui/model/Filter",
	"sap/ui/model/FilterOperator",
	"com/bobs/BobBazaar/model/models",
	"sap/m/MessageToast",
	"sap/m/Text",
	"sap/ui/core/BusyIndicator"
], function (BaseController, JSONModel, History, formatter, Filter, FilterOperator, models, MessageToast, Text, BusyIndicator) {
	"use strict";

	return BaseController.extend("com.bobs.BobBazaar.controller.Home", {

		formatter: formatter,
		onInit: function () {

			this._oComponent = sap.ui.component(sap.ui.core.Component.getOwnerIdFor(this.getView()));
			var oViewModel = new JSONModel({
				GiftCardBalance: false
			});
			this.setModel(oViewModel, "homeView");
			this.getView().setModel(models.ticketsModel(), "tickets");
			var obj = this._oComponent.getModel("globalDataModel").getData();
			obj.List = [];

			this._oComponent.getModel("globalDataModel").refresh(true);
		},

		onAfterRendering: function () {
			var oView = this.getView();

			// obj.List = [{
			// 	article: "123456",
			// 	title: "Greta Faux Diamond Mirror with LED",
			// 	subTitle: 'Dimensions: 26"W x 27"D x 10"H',
			// 	rows: 2,
			// 	columns: 9,
			// 	cost: "$249.99",
			// 	descrip: "The Noralie mirror offers function and style to any modern setting. This rectangular mirror features LED lighting that operates through touch control. Its frame crafted from durable engineered wood and features beveled mirrored border trim with faux diamonds inlay that glimmer and glitter in the available light.",
			// 	image: sap.ui.require.toUrl("com/bobs/BobBazaar/images") + "/Capture1.PNG"
			// }, {
			// 	article: "544778",
			// 	title: "Claudette Mirrored & Faux Diamond Mirror",
			// 	subTitle: 'Dimensions: 30"W x 1"D x 22"H',
			// 	rows: 2,
			// 	columns: 9,
			// 	cost: "$179.99",
			// 	descrip: "Display your dazzling sense of style by topping your vanity with my Claudette Mirrored & Faux Diamond Mirror. This trifold mirror features a beveled mirrored frame with faux diamonds inlay. Each piece is hinged, allowing you to adjust the position of the side panels.",
			// 	image: sap.ui.require.toUrl("com/bobs/BobBazaar/images") + "/Capture2.PNG"
			// }, {
			// 	article: "678685",
			// 	title: "Blue and White Wall Clock",
			// 	subTitle: 'Dimensions: 2"W x 17"D x 17"H',
			// 	rows: 2,
			// 	columns: 9,
			// 	cost: "$59.99",
			// 	descrip: "My Blue and White Wall Clock has the coastal vibe you’ve been dreaming about. This nautical-inspired clock has jute rope trim, distressed detailing and rustic accents. It’s the perfect solution for a wall that needs a finishing touch. ",
			// 	image: sap.ui.require.toUrl("com/bobs/BobBazaar/images") + "/Capture3.PNG"
			// }];
			// setInterval(this.byId('OrderPickupId').focus(), 5000);
			// this.byId('OrderPickupId').focus();
			/*this.byId('OrderPickupId').addEventDelegate({
				onAfterRendering: function () {
				this.byId('OrderPickupId').focus();
				}.bind(this)
			});*/
			jQuery.sap.delayedCall(500, this, function () {
				this.byId('OrderPickupId').focus();
			});
		},
		onOrderPickupSubmit: function (oEvent) {
			BusyIndicator.show();
			var path = this._oComponent.getModel('ZFIO_ORDER_SRV').createKey("/ArticleValidationSet", {
				Matnr: oEvent.getParameter('value'),
				PostlCode: '06042',
				OrderType: 'ZOR',
				Ropnum: ''
			});

			this._oComponent.getModel('ZFIO_ORDER_SRV').read(path, {
				success: function (data) {
					if (data.Valid === '') {
						BusyIndicator.hide();
						MessageToast.show("Invalid Article");
						this.byId('OrderPickupId').setValue();
						jQuery.sap.delayedCall(500, this, function () {
							this.byId('OrderPickupId').focus();
						});
					} else
						this._fetchAricleDetails(this, data.Matnr, '06042');
					// call the https://webidetesting9747523-hbc669cf1.dispatcher.us3.hana.ondemand.com/sap/opu/odata/sap/ZFIO_ARTICLE_SRV/ArticleSet(Article='2700',Zipcode='06042')?$expand=Component%2CTexts%2CGoof%2CDProp%2CRelations%2CDimensions%2CAStatus%2CParts&$filter=Zipcode%20eq%20%2706042%27
				}.bind(this),
				error: function (error) {
					BusyIndicator.hide();
				}.bind(this)
			});
		},

		_fetchAricleDetails: function (that, article, code) {
			var payload = {
				"StoreState": "CT",
				"StoreZipcode": "06042",
				"StoreCountry": "US",
				"RefdocCat": "",
				"Ropnum": "",
				"StackCustomer": "",
				"Bapi": "",
				"AlttaxCls": "1",
				"AlttaxText": "",
				"BalAmt": "0.00",
				"BillBlock": "",
				"BillBlockDesc": "",
				"Create": "",
				"Currency": "",
				"Customer": "",
				"DelvAmt": "0.00",
				"DlvBlock": "",
				"DlvBlockDesc": "",
				"DlvOverride": "",
				"DocCat": "",
				"DocNumber": "",
				"GoofAmt": "0",
				"GoofOverride": "",
				"GoofText": "N",
				"InspInd": "",
				"InspIndDesc": "",
				"MerchAmt": "0",
				"Name": "",
				"OnetimeCustomer": "",
				"OrderType": "",
				"OrderTypeDesc": "",
				"OrderValue": "0",
				"OrdReason": "",
				"OrdReasonDesc": "",
				"OrdTyRsn": "",
				"PaidAmt": "0",
				"PoSupplem": "",
				"PurchNoC": "",
				"RecDate": null,
				"RecyclAmt": "0",
				"RefDoc": "",
				"Simulate": "X",
				"SplOrdAmt": "0",
				"SplOverride": "",
				"Status": "",
				"Store": "4",
				"StoreName": "",
				"TaxAmt": "0",
				"TotAmt": "0",
				"Update": "",
				"Item": [{
					"PgiQty": "0.000",
					"RefdocIt": "000000",
					"WerksZz04": "",
					"Zonename": "",
					"Zonetype": "",
					"RefdocQty": "0.000",
					"Route": "",
					"CondType": "",
					"Newarticle": "X",
					"Refdocno": "",
					"PriceOverride": "0",
					"UnitPrice": "270.00",
					"GoofProof": "02",
					"GoofVtext": "N",
					"DocNumber": "",
					"Mtpos": "",
					"RecyclFee": "0.00",
					"CondValue": "0",
					"HgLvItem": "",
					"Uepst": "",
					"CompDt": null,
					"CondPUnt": "",
					"SiteDesc": "",
					"CondDUnt": "",
					"ItmNumber": "",
					"CondVal1": "0",
					"Material": "2700",
					"ReaForRej": "",
					"ShipPoint": "ZZ03",
					"ShortText": "Take With",
					"SalessetHdr": "",
					"ShipMthd": "",
					"ReqQty": "1",
					"ItmCat": "",
					"ItmCatTxt": "",
					"Site": "",
					"AvailDt": null,
					"DelivDt": null,
					"SchDt": null,
					"NetValue": "270.00",
					"ItemBlock": "",
					"ShipStatus": "",
					"RejStatus": "",
					"BillBlock": ""
				}],
				"Partners": [{
					"Adrnr": "",
					"PartnRole": "Z1",
					"Region": "CT",
					"Taxjurcode": "0700300000",
					"Country": "US",
					"SdDoc": "",
					"ItmNumber": "000000",
					"PartFunc": "1. GX Specialist 1",
					"Name": "Anudeep Paleru",
					"Customer": "T1234",
					"Street": "428 TOLLAND TURNPIKE",
					"PostlCode": "06042",
					"City": "MANCHESTER",
					"Telephone": "",
					"Telephone2": "",
					"Email": ""
				}],
				"Payments": [],
				"Texts": [],
				"HdrEditFlags": {
					"results": []
				},
				"ItmEditFlagsSet": {
					"results": []
				},
				"Appind": "M"
			}
			payload.Item[0].Material = article;
			that._oComponent.getModel('ZFIO_ORDER_SRV').create("/HeaderSet", payload, {
				success: function (oData, response) {
					BusyIndicator.hide();
					var obj = this._oComponent.getModel("globalDataModel").getData();
					obj.oData = {};
					var item = {
						article: oData.Item.results[0].Material,
						title: oData.Item.results[0].ShortText,
						subTitle: 'Dimensions: 26"W x 27"D x 10"H',
						rows: 2,
						columns: 9,
						quantity: oData.Item.results[0].ReqQty,
						Tax: oData.TaxAmt,
						cost: oData.Item.results[0].NetValue,
						descrip: "The Noralie mirror offers function and style to any modern setting. This rectangular mirror features LED lighting that operates through touch control. Its frame crafted from durable engineered wood and features beveled mirrored border trim with faux diamonds inlay that glimmer and glitter in the available light.",
						image: sap.ui.require.toUrl("com/bobs/BobBazaar/images") + "/Capture1.PNG"
					}
					obj.List.push(item);
					obj.oData = oData;
					this._oComponent.getModel("globalDataModel").refresh(true);
					this.byId('OrderPickupId').setValue();
					jQuery.sap.delayedCall(500, this, function () {
						this.byId('OrderPickupId').focus();
					});
				}.bind(that),
				error: function (error) {
					BusyIndicator.hide();
				}.bind(that)
			});
		},

		onPrceedToCheckOut: function () {
			this.getRouter().navTo("PaymentSection", {
				// objectId: this.sObjectId
			}, true);
		},

		onQuantityChange: function (oEvent) {
			BusyIndicator.show();
			this.changedLine = oEvent.getSource().getParent().getModel('globalDataModel').getProperty(oEvent.getSource().getParent().getBindingContext(
				'globalDataModel').getPath());
			var obj = this._oComponent.getModel("globalDataModel").getData();
			var filteredItem = obj.oData.Item.results.filter((item) => item.Material === this.changedLine.article);
			if (filteredItem.length > 0) {
				filteredItem[0].ReqQty = this.changedLine.quantity;
			}
			var payload = obj.oData;
			this._oComponent.getModel('ZFIO_ORDER_SRV').create("/HeaderSet", payload, {
				success: function (oData, response) {
					BusyIndicator.hide();
					var obj = this._oComponent.getModel("globalDataModel").getData();
					obj.oData = {};
					obj.List = "";
					obj.List = [];
					var item = {
						article: oData.Item.results[0].Material,
						title: oData.Item.results[0].ShortText,
						subTitle: 'Dimensions: 26"W x 27"D x 10"H',
						rows: 2,
						columns: 9,
						quantity: oData.Item.results[0].ReqQty,
						Tax: oData.TaxAmt,
						cost: oData.Item.results[0].NetValue,
						descrip: "The Noralie mirror offers function and style to any modern setting. This rectangular mirror features LED lighting that operates through touch control. Its frame crafted from durable engineered wood and features beveled mirrored border trim with faux diamonds inlay that glimmer and glitter in the available light.",
						image: sap.ui.require.toUrl("com/bobs/BobBazaar/images") + "/Capture1.PNG"
					}
					obj.List.push(item);
					obj.oData = oData;
					this._oComponent.getModel("globalDataModel").refresh(true);
					// this.byId('OrderPickupId').setValue();
					jQuery.sap.delayedCall(500, this, function () {
						this.byId('OrderPickupId').focus();
					});
				}.bind(this),
				error: function (error) {
					BusyIndicator.hide();
				}.bind(this)
			});
		},

		/*************Formatters************************/
		handleSubTotal: function (list) {
			if (list) {
				if (list.length > 0) {
					function amount(item) {
						return item.cost;
					}

					function precise_round(num, decimals) {
						return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
					}

					function sum(prev, next) {
						return precise_round(prev, 2) + precise_round(next, 2);
					}
					var oNumberFormat = sap.ui.core.format.NumberFormat.getFloatInstance({
						maxFractionDigits: 2,
						groupingEnabled: true,
						groupingSeparator: ",",
						decimalSeparator: "."
					});
					return oNumberFormat.format(Number(list.map(amount).reduce(sum)).toFixed(2));
				} else
					return "0.00";
			} else
				return "0.00";
		},
		handleTaxTotal: function (list) {
			if (list) {
				if (list.length > 0) {
					function amount(item) {
						return item.Tax;
					}

					function precise_round(num, decimals) {
						return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
					}

					function sum(prev, next) {
						return precise_round(prev, 2) + precise_round(next, 2);
					}
					var oNumberFormat = sap.ui.core.format.NumberFormat.getFloatInstance({
						maxFractionDigits: 2,
						groupingEnabled: true,
						groupingSeparator: ",",
						decimalSeparator: "."
					});
					return oNumberFormat.format(Number(list.map(amount).reduce(sum)).toFixed(2));
				} else
					return "0.00";
			} else
				return "0.00";
		},
		handleTotal: function (list) {
			if (list) {
				if (list.length > 0) {
					function amount(item) {
						return Number(item.cost) + Number(item.Tax);
					}

					function precise_round(num, decimals) {
						return Math.round(num * Math.pow(10, decimals)) / Math.pow(10, decimals);
					}

					function sum(prev, next) {
						return precise_round(prev, 2) + precise_round(next, 2);
					}
					var oNumberFormat = sap.ui.core.format.NumberFormat.getFloatInstance({
						maxFractionDigits: 2,
						groupingEnabled: true,
						groupingSeparator: ",",
						decimalSeparator: "."
					});
					return oNumberFormat.format(Number(list.map(amount).reduce(sum)).toFixed(2));
				} else
					return "0.00";
			} else
				return "0.00";
		}

	});
});