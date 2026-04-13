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

	return BaseController.extend("com.bobs.BobBazaar.controller.Payment", {
		formatter: formatter,
		onInit: function () {
			var oViewModel = new JSONModel({});
			this.setModel(oViewModel, "CheckOutView");
			this._oComponent = sap.ui.component(sap.ui.core.Component.getOwnerIdFor(this.getView()));
			this.getRouter().getRoute("PaymentSection").attachPatternMatched(this._onObjectMatched, this);
			
		},
		_onObjectMatched: function(oEvent){
			this.getView().addStyleClass("sapUiSizeCozy");

			var obj = this._oComponent.getModel("globalDataModel").getData();
			obj.paidFull = false;
			this._oComponent.getModel("globalDataModel").refresh(true);

			var oViewModel = this.getModel("CheckOutView"),
				oDModel = this.getModel("data"),
				oOrModel = this.getModel("orderModel"),
				// aCarts = oDModel.getProperty("/carts"),
				that = this;
			// that.getView().byId("idsaletext").setValue(''); //###SCHINDAM SAVE BOBBOOST Text
			this.From;
			this._initializeViewModel(oViewModel);
			// vijay code for refresh logic start
			// var orderId = oViewModel.getProperty("/Order/DocNumber");
			// if (sap.ui.core.routing.History.getInstance().getPreviousHash() === undefined) {
			// 	// alert("page refreshed");
			// 	this.getRouter().navTo("RouteHome");
			// 	return;
			// }
			// vijay code for refresh logic end
			// var oCart = oDModel.getProperty("/stackedCustomer/cart");
			var oCart;
			if (oCart) {
				oViewModel.setProperty("/Order", oCart);
				// that.getPaymentSet(oCart.Payments.results, true);
				if (oCart.DocNumber === "") {
					oViewModel.setProperty("/showEditStoreButton", true);
				} else {
					oViewModel.setProperty("/showEditStoreButton", false);
				}

				if (oCart.Item.results.length) {
					that._transformData(oViewModel, oOrModel, oDModel, oCart, that);
				}
				// commented for getting data while opening dialog
				// this._getOrdReasonSetDD(oCart.OrderOrderType);
				// Begin of changes SCHINDAM TR#145452  Add PO Validation for ZRAC/ZRP
				if (oCart.OrderType === "ZRAC" || oCart.OrderType === "ZRP") {
					that.GetLenderName(oCart.OrderType);
				}
				// End of changes SCHINDAM TR#145452  Add PO Validation for ZRAC/ZRP
			}

			//this.isZOR = oEvent.getParameter("arguments").ZOR === undefined ? false : oEvent.getParameter("arguments").ZOR; //ZOR From HOME

			this.getView().byId("idIconTabBar").setSelectedKey("Customer");

			// code start here vijay for payment tab 31-08-2019
			// this.getView().byId("idBWAmount").setValue("");
			// this.getView().byId("idAccountNumber").setValue("");
			// code end here vijay for payment tab 31-08-2019
			//SR 114342 - reference ZQT if exists when creating order - chornigold - 3/3/2022
			if (oViewModel.getProperty("/Order/RefdocTxt") !== "") {
				//show message with text, don't get return orders
				// this.getView().byId("refDocText").setVisible(true);
				// this.getView().byId("tblReturnOrder").setVisible(false);
			} else {
				this.getView().byId("refDocText").setVisible(false);
			}
			//End SR 114342
			//SR 102532 - enable return order service for new orders only - chornigold - 11/10/2021
			// if (oViewModel.getProperty("/Order/Texts/results").length == 0) {
			// 	this._getReturnOrders();
			// } else {
			// this.getView().byId("tblReturnOrder").setVisible(false);
			// }
			//SR ????? - add reschedule button - chornigold - 6/29/2021

			this.getView().byId("idIconTabBar").setSelectedKey("Payment");
			oViewModel.setProperty("/ShowSubmitButton", true);
			oViewModel.setProperty("/ShowNextButton", false);

		},
		_initializeViewModel: function (oViewModel) {
			if (!oViewModel) {
				oViewModel = this.getModel("CheckOutView");
			}
			//Change for Delivery Calendar - Start - Krishnakant - 03/24/2023
			var oDataModel = this.getModel("data");
			//Change for Delivery Calendar - End  - Krishnakant - 03/24/2023
			oViewModel.setData({
				data: {
					imgPath: jQuery.sap.getModulePath("com.bobs.sales" + "/images/"),
					ImageExtension: oDataModel ? (oDataModel.getProperty("/userData/Sysid") === "DE1" ? "int_" : "mpos_") : "" //Change for Delivery Calendar  - Krishnakant - 03/24/2023
				},
				busy: false,
				delay: 0,
				showHeader: true,
				Order: {},
				SalesNotes: "",
				InternalNotes: "",
				DcNotes: "",
				DelNotes: "",
				SpecialNotes: "",
				BuildingNotes: "",
				ImageExtension: oDataModel ? (oDataModel.getProperty("/userData/Sysid") === "DE1" ? "int_" : "mpos_") : "", //Change for Delivery Calendar  - Krishnakant - 03/24/2023
				CrossNotes: "",
				RelatedNotesOrders: [],
				RelatedNotes: "",
				showSalesSaveNotesBtn: true,
				showinternalSaveNotesBtn: false,
				storeNum: oDataModel ? oDataModel.getProperty("/userData/Store") : "", //Change for Delivery Calendar  - Krishnakant - 03/24/2023
				enableSaveNotesBtn: false,
				enableInternalSaveNotesBtn: false,
				AssociateSet: [],
				BlockReasons: [],
				BoltdevSrhSet: [],
				Associate: {
					SearchName: "",
					SearchNum: "",
					showTable: false
				},
				returnDesc: false,
				bBlockOrderOpen: false,
				Applied: 0,
				PriceOverridden: false,
				ShowBackButton: false,
				ShowNextButton: true,
				ShowSubmitButton: false,
				GiftCardBalance: false,
				clicked: false,
				ReaForRej: "",
				RejectionSet: [],
				clearGoofAll: false,
				showEditStoreButton: false,
				VS: {
					Name: sap.ui.core.ValueState.None,
					City: sap.ui.core.ValueState.None,
					PostlCode: sap.ui.core.ValueState.None,
					Street: sap.ui.core.ValueState.None,
					EMail: sap.ui.core.ValueState.None,
					Telephone: sap.ui.core.ValueState.None,
					Telephone1: sap.ui.core.ValueState.None,
					SEMail: sap.ui.core.ValueState.None
				},
				enableGoofAll: true,
				TermSet: {},
				AccountTypeKey: "",
				CCValue: "",
				EditSoldTo: false,
				AccountNoValueState: "None",
				ScrollContainerHight: "300%",
				EditAssociates: false,
				AssoItems: [],
				link: {
					viaAll: "",
					AccountTypeDesc: "",
					AccountTypeKey: "",
					BoltDevice: "",
					BoltDeviceDesc: "",
					CheckDesc: ""
				},
				bZipCodeChange: false,
				itemSelected: true,
				itemExpand: {},
				EnableControls: true,
				MissingAssociate: false,
				HeaderFlags: {},
				OrderSaveData: {},
				POChangeCalled: false,
				StoreListSet: [],
				accTypeSelected: false,
				/*01-13-2020 - vijay code change for BOBS W2P - A/C num and amount disable*/
				MOPOverridden: false, //SR 157814 - chornigold - 11/8/2022
				TakeWithNowValidated: false, //SR 182624 - 5/15/2023
			});
			//commented for list view included instead of dropdown
			// this.getView("CheckOutView").byId("clearShipPointAtC").setSelectedKey();
			// this.getView().byId("idEditShipTo").setVisible(false);
			// this.getView().byId("displayShipto").setVisible(true);
			// this.getView().byId("crossNotes").setValue("");
			// this.getView().byId("buildingNotes").setValue("");
			// this.getView().byId("salesNotes").setValue("");
			// this.getView().byId("specialNotes").setValue("");
			// this.getView().byId("internalNotes").setValue("");
			// this.getView().byId("dcNotes").setValue("");
			// this.getView().byId("delNotes").setValue("");
			// this.getModel("Payments").setData({
			// 	BW2P: [],
			// 	SCAvailableCredit: 0,
			// 	AppliedList: [],
			// 	Order: {}
			// });
			this.Hpart = '';
			this.Iapart = '';
			// this.getView().byId("idCartItems").removeSelections();
			// this.getView().byId("idCartItems").destroyItems();
			// this.getView().byId("BwpTable").setVisible(false);
			// this.getView().byId("bobswaypaylabel").setVisible(true);
			// this._getStoreList();
			this.validateShipEmail = true;

			//Suman Notes Erase issue : 205585 BOBSUITE - Orders are not saving notes
			this.crossNotes = "";
			this.buildingNotes = "";
			this.specialNotes = "";
			this.internalNotes = "";
			this.dcNotes = "";
			this.delNotes = "";
			this.affirmInfo = false;
		},

		onApplyFull: function () {
			var obj = this._oComponent.getModel("globalDataModel").getData();
			obj.paidFull = true;
			this._oComponent.getModel("globalDataModel").refresh(true);
		},

		onSubmitPress: function () {
			BusyIndicator.show();
			var obj = this._oComponent.getModel("globalDataModel").getData();
			var payload = obj.oData;
			payload.Payments = [];
			var list = obj.List;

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
			var total = oNumberFormat.format(Number(list.map(amount).reduce(sum)).toFixed(2));

			payload.Payments.push({
				CcType: "CHKE",
				Authamount: total,
				CcNumber: "",
				CcValidT: new Date(),
				CcName: "CHKE",
				SdDoc: "",
				AuthRefno: "",
				AuthDate: null,
				AuthTime: null,
				Merchidcl: "",
				CcReact: "",
				Reasontext: "",
				Currency: "X"
			});
			// delete payload.Item.results[0].__metadata;
			payload.Item.results.forEach((item) => {
				delete item.__metadata;
			});
			payload.HdrEditFlags.results.forEach((item) => {
				delete item.__metadata;
			});
			payload.ItmEditFlagsSet.results.forEach((item) => {
				delete item.__metadata;
			});
			payload.Partners.results.forEach((item) => {
				delete item.__metadata;
			});
			payload.Texts.results.forEach((item) => {
				delete item.__metadata;
			});

			delete payload.__metadata;

			payload.Simulate = '';
			payload.Update = '';
			payload.Create = 'X';

			// payload.Salesorder= "1396462";
			// payload.LockVolItemSet = [];
			this._oComponent.getModel('ZFIO_ORDER_SRV').create("/HeaderSet", payload, {
				success: function (oData, response) {
					BusyIndicator.hide();
					var bCompact = !!this.getView().$().closest(".sapUiSizeCompact").length;
					sap.m.MessageBox.success(
						"Order " + JSON.parse(response.body).d.DocNumber + " Created", {
							styleClass: bCompact ? "sapUiSizeCompact" : ""
						}
					);
					var that = this;
					sap.m.MessageBox.success(
						"Order " + JSON.parse(response.body).d.DocNumber + " Created", {
							actions: [sap.m.MessageBox.Action.OK],
							styleClass: bCompact ? "sapUiSizeCompact" : "",
							onClose: function (sAction) {
								var obj = that._oComponent.getModel("globalDataModel").getData();
								obj.List = [];
								obj.oData = {};
								that._oComponent.getModel("globalDataModel").refresh(true);
								that.getRouter().navTo("home", {

								}, true);
							}
						}
					);
				}.bind(this),
				error: function (error) {
					BusyIndicator.hide();
				}.bind(this)
			});
		},

		onCancelPress: function () {
			this.getRouter().navTo("home", {

			}, true);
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
		handleTotal: function (list, flag) {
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
					if (flag)
						return "0.00";
					else
						return oNumberFormat.format(Number(list.map(amount).reduce(sum)).toFixed(2));
				} else
					return "0.00";
			} else
				return "0.00";
		},
		
		handleAppliedTotal: function (list, flag) {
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
					if (!flag)
						return "0.00";
					else
						return oNumberFormat.format(Number(list.map(amount).reduce(sum)).toFixed(2));
				} else
					return "0.00";
			} else
				return "0.00";
		}
	});
});