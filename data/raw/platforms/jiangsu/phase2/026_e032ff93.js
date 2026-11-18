/*！
 * 资源列表页
 * date:2022-01-18
 * author: fms;
 */

(function () {

	var deptData = {
		allOu: {},
		provinceOu: {},
		cityOu: {}
	};

	var $pager = $('#pager'),
		$selectedOptions = $('#selected-options'),
		$clearOptions = $('#clear-options'),
		$resourceList = $('#resource-list'),
		$resourceList2 = $('#resource-list2'),
		$subject = $('#subject'),
		$industry = $('#industry'),
		$scene = $('#scene'),
		$dep = $('#dep'),
		$city = $('#city'),
		$opentype = $('#opentype'),
		$cityMore = $('#city-more'),
		$knowList =  $('#know-list'),
		$cityLink,
		$knowMore = $('#know-more'),
		$resourcesType = $('#resourcesType'),
		$noLimitType = $('.type-no-limit'),
		$body = $('body'),
		$menuLeft = $('#content-l'),
		deptKey = '',
		cityKey = '',
		deptTmp = '',
		cityTmp = '',
		currentPage,
		isShowMore = false,
		isFirst = true,
		ifShowTime = true,
		selectedData = [],
		$allResult = $('.result-count'),
		$allCity = $('#all-city'),
		$allDept = $('#all-dept'),
		$keyInput = $('.key-input'),
		isDept = Util.getUrlParams('depart') ? 1 : 0,
		isCity = getP() ? 1 : 0,
		$dropList = $('.dropdown-list'),
		$resultList = $('.result-list'),
		$tabBd = $('.tab-bd'),
		$tabHd = $('.select-item'),
		$resultBox = $('.result-box'),
		$leftInput = $('.left-input'),
		$leftSearch = $('.left-search-btn'),
		$deptInput = $('#dept-input'),
		$cityInput = $('#city-input');


	var defaultPageSize = '15', // 默认分页大小
		pageIndex = 0, // 默认页码
		sortField = 'openlastsyncdate', // 排序字段，默认按资源更新日期
		sortOrder = 'desc', // 排序方式，降序desc，升序asc
		resourcesName = '', // 资源关键字
		resourceSubject = Util.getUrlParams('subject') || '', // 资源领域
		resourceIndustry = Util.getUrlParams('industry') || '', // 资源行业
		resourceScene = Util.getUrlParams('scene') || '', // 资源场景
		registDepartGuid = Util.getUrlParams('depart') || '', // 资源机构guid
		city = getP() || '', // 设区市
		openType = Util.getUrlParams('opentype') || '', // 开放类型
		resourcesType = Util.getUrlParams('type') || '', // 资源类型
		resourceFormat = Util.getUrlParams('format') || '', // 资源格式
		orderType = Util.getUrlParams('ordertype') || '', // 首页跳转类型
		depTabName = '省级部门'; // 部门tab名称，取getProvideDepartment返回的tabName（地市门户显示市名）


	// 0107新增

	$menuLeft.on('click', '.condition-type1-sec-item', function () {
		var $this = $(this),
			$parent = $this.parent(),
			guid = $this.data('guid'),
			field,
			value;
		// 防止重复点击
		if ($this.hasClass('active')) {
			return false;
		}
		if ($parent.hasClass('dep-list')) {
			isDept = 1;
			field = depTabName;
		} else {
			isDept = 0;
			field = '设区市';
			var name = $this.find('.name').text();
			// 显示更多
			// $cityLink.addClass('hidden');
			$cityLink.each(function(i,e){
				var $dom = $(e);
				var type = $dom.data('type');
				if(name === type){
					$dom.removeClass('hidden').siblings().addClass('hidden');
				}
			});
		}
		$this.addClass('active').siblings().removeClass('active');
		value = $this.find('.name').text();
		// 单选
		$selectedOptions.find('.left-selected').remove();
		var dataType = $parent.hasClass('dep-list') ? 'registDepartGuid' : 'city';
		var str = '<li class="left-selected selected-option" data-type="' + dataType + '" data-id="' + guid + '"><span title="' + field + '：' + value + '">' + field + '：' + value + '</span><i class="delete-icon"></i></li>';
		$selectedOptions.prepend(str);
	});

	// 获取url参数值
	function getP() {
		if (Util.getUrlParams('city')) {
			var city1 = decodeURIComponent(location.search.substring(1)).replace('city=', ''),
				city2 = location.hash,
				str = city1 + city2;
			return str;
		}
		return 0;
	}


	// 展开收起
	var $condition = $('.condition-type1');
	$condition.on('click', '.arrow-btn', function () {
		var $this = $(this),
			$content = $this.parent('.condition-content');
		if ($content.hasClass('show')) {
			$content.removeClass('show').addClass('hide');
		} else {
			$content.removeClass('hide').addClass('show');
		}
	});

	function noLimit($obj) {
		$obj.prepend('<li class="no-limit l">\
        <a href="javascript:;" data-title="不限"><span class="name">不限</span></a></li>');
		if (!$obj.find('.active').length) {
			$obj.find('.no-limit').addClass('active');
		}
	}

	// 点击不限
	$condition.on('click', '.no-limit', function () {
		var $this = $(this),
			$parent = $this.parents('.js-field'),
			field = $parent.data('field'),
			$option = $('.selected-option'),
			len = $option.length;
		$this.addClass('active').siblings().removeClass('active');
		for (var i = 0; i < len; i++) {
			var $obj = $option.eq(i);
			if ($obj.data('type') === field) {
				$obj.remove();
				var num = $('.selected-option').length;
				if (num === 0) {
					$clearOptions.addClass('hidden');
				}
			}
		}
		$parent.data('guid', '');
		getResourceList();
	});

	// 省直部门、设区市搜索关键字
	$resultList.on('click', '#dept-input-icon', function () {
		isDept = 1;
		isCity = 0;
		deptKey = $deptInput.val();
		accessProvideDep();
		setTimeout(function () {
			$allDept.trigger('click');
		}, 900);
		// },300);
	}).on('click', '#city-input-icon', function () {
		isDept = 0;
		isCity = 1;
		cityKey = $cityInput.val();
		getCity();
		setTimeout(function () {
			$allCity.trigger('click');
		}, 900);
		// },300);
	}).on('click', '.result-count', function () {
		// 全部数据
		var $all = $(this);
		$('.menu-item').removeClass('active');
		$('.js-field').each(function (i, item) {
			var $this = $(item);
			if ($this.data('field') === 'city') {
				if (isFirst && Util.getUrlParams('city')) {
					isFirst = false;
				} else {
					if ($tabHd.eq(0).hasClass('active')) {
						$this.data('guid', '');
					} else {
						$this.data('guid', 'all');
					}
				}
			} else {
				$this.data('guid', '');
			}
		});
		if (deptKey || cityKey) {
			var $obj = $all.closest('.result-box'),
				field = $obj.data('field'),
				guid = $all.data('guid');
			if (field === 'registDepartGuid') {
				$obj.data('guid', guid);
			} else if (field === 'city') {
				if (!guid) {
					guid = 'all';
				}
				$obj.data('guid', guid);
			}
		}
		$cityLink.addClass('hidden');
		clear();
		getResourceList();
	}).on('keyup', '#dept-input', function (event) {
		isDept = 1;
		isCity = 0;
		deptKey = $deptInput.val();
		if (deptKey === '') {
			if (event.which === 13) {
				$deptInput.trigger('click');
			}
			$('.left-selected').remove();
			var $option = $('.selected-option'),
				len = $option.length;
			if (len <= 0) {
				$clearOptions.addClass('hidden');
			}
			accessProvideDep();
		}
	}).on('keyup', '#city-input', function (event) {
		isDept = 0;
		isCity = 1;
		cityKey = $cityInput.val();
		if (cityKey === '') {
			if (event.which === 13) {
				$cityInput.trigger('click');
			}
			$('.left-selected').remove();
			var $option = $('.selected-option'),
				len = $option.length;
			if (len <= 0) {
				$clearOptions.addClass('hidden');
			}
			$allCity.data('guid', 'all');
			getCity();
			$('.js-field[data-field="city"]').data('guid', 'all');
			getResourceList();
		}
	});


	function clear() {
		var $option = $('.selected-option'),
			len = $option.length,
			$field = $('.js-field'),
			num = $field.length;
		for (var i = 0; i < len; i++) {
			var $obj = $option.eq(i),
				type = $obj.data('type');
			for (var j = 0; j < num; j++) {
				var $item = $field.eq(j);

				var field = $item.data('field');
				if (type === field) {
					if (type !== 'registDepartGuid' && type !== 'city') {
						$item.data('guid', '');
					}
					$item.find('.active').removeClass('active');
					$item.find('.no-limit').addClass('active');
				}
			}
		}
		$selectedOptions.find('.selected-option').remove();
		$clearOptions.addClass('hidden');
	}

	// 左侧列表tab切换
	$body.Tab({
		hd: '.select-item',
		bd: '.tab-bd',
		activeIndex: 0,
		after: function ($bd) {
			var index = $bd.index();
			$('.menu-item').removeClass('active');
			$tabBd.removeClass('active');
			$tabBd.eq(index).addClass('active');
			if (index === 0) {
				if($deptInput.val() !== ''){
					$deptInput.val('');
				}
				isDept = 1;
				$allDept.trigger('click');
				$cityMore.addClass('hidden');
				// 重新获取右上
				getResourceCount('');
				$("#condition").show();
			} else if (index === 1) {
				if($cityInput.val() !== ''){
					$cityInput.val('');
				}
				isDept = 0;
				// 切换到设区市时清空省级部门筛选条件，确保只展示设区市数据
				$('.js-field[data-field="registDepartGuid"]').data('guid', '');
				$allCity.trigger('click');
				$cityMore.removeClass('hidden');
				// 重新获取右上
				getResourceCount('city');
				$("#condition").hide();
			}
		}
	});


	// obj为要高亮显示的html对象
	var $tooltip = $('#tooltip'),
		x = 10,
		y = 20,
		newtitle = '';

	$('.condition').on('mouseover', '.condition-type1-sec-item a,.type-name', function (e) {
		newtitle = $(this).data('title');
		$tooltip.html(newtitle);
		$tooltip.css({
			'left': (e.pageX + x + 'px'),
			'top': (e.pageY + y + 'px')
		}).show();
	}).on('mouseout', '.condition-type1-sec-item a,.type-name', function () {
		$tooltip.hide();
	}).on('mousemove', '.condition-type1-sec-item a,.type-name', function (e) {
		$tooltip.css({
			'left': (e.pageX + x + 'px'),
			'top': (e.pageY + y + 'px')
		}).show();
	});


	// 高度判断
	// $(window).on('resize', function () {
	// 	var $win = $(this),
	// 		ch = $win.height(),
	// 		height = ch - 352;
	// 	$dropList.css('height', height);
	// }).trigger('resize');

	var urlParams = {
		resourceSubject: resourceSubject,
		resourceIndustry: resourceIndustry,
		resourceScene: resourceScene,
		registDepartGuid: registDepartGuid,
		city: city,
		openType: openType
	};
	var urlParams2 = {
		resourcesType: resourcesType,
		resourceFormat: resourceFormat
	};

	// 处理默认参数
	function initParams() {
		for (var key in urlParams) {
			if (urlParams.hasOwnProperty(key)) {
				var val = urlParams[key];
				if (val) {
					isFirst = false;
					if (key !== 'city') {
						var $item = $('.js-field[data-field="' + key + '"]'),
							$this = $item.data('guid', val);
						$item.data('guid', val).addClass('active');
						$('[data-type="' + key + '"]', $selectedOptions).remove();
					}
					if (key === 'registDepartGuid' || key === 'city') {
						isFirst = true;
						if (key === 'city') {
							$cityMore.removeClass('hidden');
						}
					}
				}
			}
		}
		for (var key in urlParams2) {
			if (urlParams2.hasOwnProperty(key)) {
				var val = urlParams2[key];
				if (val) {
					isFirst = false;
					var $field = $('.js-field[data-field="' + key + '"]'),
						$obj = $field.data('guid', val).find('li[data-type="' + val + '"]'),
						title = $field.data('name'),
						name = $obj.children().data('title');
					$field.find('.type-no-limit').removeClass('active');
					selectedData.push({
						field: key,
						title: title,
						name: name,
						guid: val
					});
					renderSelect(selectedData);
					$obj.addClass('active');

				}
			}
		}
	}
	initParams();

	// 渲染选中
	function renderSelect(data) {
		$.each(data, function (i, item) {
			if (item.field !== 'registDepartGuid' && item.field !== 'city') {
				$('[data-type="' + item.field + '"]', $selectedOptions).remove();
				var option = '<li class="selected-option" data-type="' + item.field + '" data-id="' + item.guid + '"><span title="' + item.title + '：' + item.name + '">' + item.title + '：' + item.name + '</span><i class="delete-icon"></i></li>';
				$selectedOptions.prepend($(option));
				$clearOptions.removeClass('hidden');
				toggleSelected();
			}
		});
	}

	var resultTmpl = Util.getTplInstance('result-tmpl'),
		resultTmpl2 = Util.getTplInstance('result2-tmpl'),
		conditionTmpl = Util.getTplInstance('condition-tmpl'),
		depTmpl = Util.getTplInstance('dep-tmpl'),
		cityTmpl = Util.getTplInstance('city-tmpl');

	// 获取查询参数
	function getQuery() {
		var query = {}; // 获取资源列表的查询参数
		if(orderType !== ''){
			if(orderType == 1) {
				query.sortField = "openlastsyncdate";
				query.sortOrder = "desc";
			}
			else if(orderType == 2) {
				query.sortField = "downloadCnt";
				query.sortOrder = "desc";
			}
			else if(orderType == 3) {
				query.sortField = sortField;
				query.sortOrder = sortOrder;
			}
			else if(orderType == 4) {
				query.sortField = "resultscore";
				query.sortOrder = "desc";
			}
		}
		if (query.sortField == null || query.sortField == ''){
			query.sortField = sortField;
			query.sortOrder = sortOrder;
		}
		query.currentPage = pageIndex;
		query.pageSize = defaultPageSize;
		query.resourcesName = resourcesName;
		query.resourceSubject = resourceSubject;
		query.resourceIndustry = resourceIndustry;
		query.resourceScene = resourceScene;
		query.registDepartGuid = registDepartGuid;
		query.city = city;
		query.orderType = orderType;

		selectedData = [];

		$('.js-field').each(function (i, item) {
			var $this = $(item),
				guid = $this.data('guid') || '';
			if ($this.data('guid') !== undefined) {
				guid = $this.data('guid');
			}
			if ($this.data('field') === resourceSubject || $this.data('field') === resourceIndustry || $this.data('field') === resourcesType || $this.data('field') === registDepartGuid || $this.data('field') === city) {
				query[$this.data('field')] = '';
			} else {
				query[$this.data('field')] = guid;
			}
			if (guid) {
				query[$this.data('field')] = guid;
			}
			if (guid && isFirst) {
				selectedData.push({
					field: $this.data('field'),
					title: $this.data('name'),
					name: $this.find('.active').text(),
					guid: guid
				});
			}
		});
		if (isFirst) {
			// renderSelect(selectedData);
			if (resourcesType) {
				$noLimitType.removeClass('active');
			}
		}
		// 部门和设区市互斥：选中具体设区市时清空部门条件，反之亦然
		if (query.city && query.city !== 'all') {
			query.registDepartGuid = '';
		} else if (query.registDepartGuid) {
			query.city = '';
		}
		return query;
	}


	// 获取数据领域
	function getResourceCount(val) {
		Util.ajax({
			url: Config.ajaxUrls.getResourceCount,
			data: {
				classifyType: 'registDepartGuid',
				classifyValue: val
			}
		}).done(function (data) {
			console.log(data)
			data = data.custom;
			// 有默认选中
			if (resourceSubject) {
				$.each(data.subList, function (i, item) {
					if (item.itemvalue === resourceSubject) {
						item.active = true;
						selectedData.push({
							field: 'resourceSubject',
							title: '所属主题',
							name: item.itemtext,
							guid: item.itemvalue
						});
					}
				});
			}
			if (resourceIndustry) {
				$.each(data.industryList, function (i, item) {
					if (item.itemvalue === resourceIndustry) {
						item.active = true;
						selectedData.push({
							field: 'resourceIndustry',
							title: '所属行业',
							name: item.itemtext,
							guid: item.itemvalue
						});
					}
				});
			}
			if (resourceScene) {
				$.each(data.sceneList, function (i, item) {
					if (item.itemvalue === resourceScene) {
						item.active = true;
						selectedData.push({
							field: 'resourceScene',
							title: '所属场景',
							name: item.itemtext,
							guid: item.itemvalue
						});
					}
				});
			}
			if (openType) {
				$.each(data.typeList, function (i, item) {
					if (item.itemvalue === openType) {
						item.active = true;
						selectedData.push({
							field: 'openType',
							title: '开放类型',
							name: item.itemtext,
							guid: item.itemvalue
						});
					}
				});
			}


			renderSelect(selectedData);

			conditionTmpl.setView({
				listData: data.subList
			}).renderTo($subject[0]);

			conditionTmpl.setView({
				listData: data.industryList
			}).renderTo($industry[0]);

			conditionTmpl.setView({
				listData: data.sceneList
			}).renderTo($scene[0]);

			conditionTmpl.setView({
				listData: data.typeList
			}).renderTo($opentype[0]);

			noLimit($subject);
			noLimit($industry);
			noLimit($scene);
			noLimit($opentype);
		});
	}


	// 获取设区市
	function getCity() {
		Util.showLoading();
		Util.ajax({
			url: Config.ajaxUrls.getCityItemsData,
			data: {
				key: cityKey
			}
		}).done(function (data) {
			data = data.custom;
			var list = data.dataList,
				$count = $city.siblings('.result-count').find('.count');
			cityTmpl.setView({
				listData: data.dataList
			}).renderTo($city[0]);
			loadData($('#know-tmpl'), data.dataList, $knowList);
			loadData($('#city-more-tmpl'), data.dataList, $cityMore);
			$cityLink = $('.city-link');
			if (cityKey !== '') {
				var count = data.count ? data.count : 0;
				$count.text(count);
			} else {
				$count.text(data.count+"+");
			}
			if (isFirst && isCity) {
				setTimeout(function () {
					var $item = $('.js-field[data-field="city"]');
					// 先从匹配的城市数据中提取ouGuid，设置到字段（必须在tab切换前，确保$allCity.click触发的getResourceList能拿到正确过滤条件）
					var ouGuid;
					$(list).each(function (i, e) {
						if (e.name === city) {
							ouGuid = e.ouGuid;
						}
					});
					if (ouGuid) {
						$item.data('guid', ouGuid);
					} else {
						$item.data('guid', city);
					}
					// 清空部门guid，确保设区市tab下不展示省级部门数据
					$('.js-field[data-field="registDepartGuid"]').data('guid', '');
					// 触发tab切换（内部$allCity.click会保留city guid因为isFirst&&getUrlParams('city')为true，并清空其他字段guid）
					$tabHd.eq(1).trigger('click');
					// $allCity.click()隐藏了city-link，重新显示匹配的"查看更多"按钮
					$cityLink.each(function (i, e) {
						var $dom = $(e);
						if ($dom.data('type') === city) {
							$dom.removeClass('hidden').siblings().addClass('hidden');
						}
					});
					// 高亮匹配的城市菜单项（tab切换中的$('.menu-item').removeClass('active')已清空，需重新设置）
					var $menu = $('.tab-bd.active').find('.menu-item'),
						name;
					$($menu).each(function (i, e) {
						var $obj = $(e);
						var menuName = $obj.find('.name').text();
						if (menuName === city) {
							name = menuName;
							$obj.addClass('active');
							var str1 = '<li class="left-selected selected-option" data-type="city" data-guid="' + city + '"><span title="设市区：' + name + '">设市区：' + name + '</span><i class="delete-icon"></i></li>';
							$selectedOptions.prepend(str1);
							$clearOptions.removeClass('hidden');
						}
					});
					// isFirst = true;
				}, 350);
			}
			var guidStr;
			if (cityKey !== '') {
				$(list).each(function (i, e) {
					guidStr += '#' + e.ouGuid + '#';
				});
				guidStr = guidStr.replace('undefined', '');
				$allCity.data('guid', guidStr);
				$('.js-field[data-field="city"]').data('guid', guidStr);
			}
			Util.hideLoading();
		});
	}

	getCity();

	// 获取省直部门
	function getProvideDep(val, type) {

		var data = deptData.provinceOu;


		// 渲染已选的
		var guids = $('.js-field[data-field="registDepartGuid"]').data('guid') || '';
		guids = guids.split('#');
		guids = $.grep(guids, function (x) {
			return $.trim(x).length > 0;
		});

		$.each(data.ouList, function (i, item) {
			$.each(guids, function (i2, item2) {
				if (item.ouGuid === item2) {
					item.active = true;
				}
			});
		});


		depTmpl.setView({
			listData: data.ouList
		}).renderTo($dep[0]);

		var count = data.count ? data.count : 0;
		var $all = $dep.siblings('.result-count');
		$all.find('.count').text(count);

	}


	function accessProvideDep() {
		Util.ajax({
			url: Config.ajaxUrls.getProvideDep,
			data: {
				ouName: '',
				ouType: 2,
				key: deptKey
			}
		}).done(function (data) {
			deptData.provinceOu = data.custom;
			var list = deptData.provinceOu.ouList,
				guids;
			// 部门tab名称：地市门户(iscityportal=1)返回系统参数cityname，替换页面写死的"省级部门"
			if (deptData.provinceOu.tabName) {
				depTabName = deptData.provinceOu.tabName;
				$('.select-name.dept').text(depTabName);
			}
			getProvideDep(null, null);
			$(list).each(function (i, e) {
				guids += '#' + e.ouGuid + '#';
			});
			var $field = $('.js-field[data-field="registDepartGuid"]');
			$field.data('guid', guids);
			if (deptKey !== '') {
				$allDept.data('guid', guids);
			} else {
				$allDept.data('guid', '');
				$field.data('guid', '');
			}
			if (isFirst && isDept) {
				if (Util.getUrlParams('depart')) {
					var guid = Util.getUrlParams('depart');
					$field.data('guid', guid);
				}
				var $menuItem = $('.tab-bd.active').find('.menu-item'),
					value;
				$($menuItem).each(function (i, e) {
					var $obj = $(e);
					var id = $obj.data('guid');
					if (id === registDepartGuid) {
						value = $obj.find('.name').text();
						$obj.addClass('active');
						var str = '<li class="left-selected selected-option" data-type="registDepartGuid" data-guid="' + id + '"><span title="' + depTabName + '：' + value + '">' + depTabName + '：' + value + '</span><i class="delete-icon"></i></li>';
						$selectedOptions.prepend(str);
						$clearOptions.removeClass('hidden');
					}
				});
				isFirst = false;
				getResourceList();
			} else {
				// 从首页带city参数跳转时，等getCity()设置好过滤条件后再加载，避免展示省级数据
				if (!(isCity && isFirst)) {
					getResourceList();
				}
				// 设区市tab激活时不移除菜单高亮，避免清除getCity()中已选中的设区市状态
				if (!$tabHd.eq(1).hasClass('active')) {
					$('.tab-bd.active').find('.menu-item').removeClass('active');
				}
			}
		});
	}
	accessProvideDep();


	// 获取资源列表
	function getResourceList() {
		Util.showLoading();

		var query = getQuery();
		if (query.resourcesType !== '') {
			ifShowTime = false;
		} else {
			ifShowTime = true;
		}
		Util.ajax({
			url: Config.ajaxUrls.getResourceList,
			data: query
		}).done(function (data) {
			data = data.custom;
			var list = data.resultList;
			// 数据格式处理
			$(list).each(function (i, e) {
				var tag = e.tag,
					star = e.resultScore;
				e.ifShowTime = ifShowTime;
				switch (star) {
					case 0:
						e.star = 'star0';
						break;
					case 1:
						e.star = 'star1';
						break;
					case 2:
						e.star = 'star2';
						break;
					case 3:
						e.star = 'star3';
						break;
					case 4:
						e.star = 'star4';
						break;
					case 5:
						e.star = 'star5';
						break;
					default:
						return;
				}
				$(tag).each(function (il, el) {
					var name = el.name;
					switch (name) {
						case 'CSV':
							e.CSV = 1;
							break;
						case 'XLSX':
							e.XLSX = 1;
							break;
						case 'XLS':
							e.XLS = 1;
							break;
						case 'JSON':
							e.JSON = 1;
							break;
						case 'XML':
							e.XML = 1;
							break;
						case '其他':
							e.OTHER = 1;
							break;
						case 'API':
							e.API = 1;
							break;
						default:
							return;
					}
				});
			});
			renderResourceList(data);
			// 设置list-header区域的total
			var total = data.total ? data.total : 0,
				$total = $('.total');
			$knowMore.addClass('hidden');
			// if(query.city === 'all'){
			// 	$total.text('11437+');
			// }else {
			$total.text(total);
			// }
			if (query.city === 'all') {
				var citytotal = data.citytotal;
				$total.text(citytotal);
				var all = Math.ceil(total / query.pageSize);
				if(all === currentPage){
					$knowMore.removeClass('hidden');
				}
			} else {
				$knowMore.addClass('hidden');
				if ($tabHd.eq(1).hasClass('active')){
					$total.text(total + '+');
				}
			}
			if (total > 0) {
				if ($tabHd.eq(1).hasClass('active') && query.city !== 'all') {
					$pager.addClass('hidden');
				}else {
					$pager.removeClass('hidden');
				}
				$resourceList.removeClass('empty');
				renderPager(query.currentPage, query.pageSize, total);
			} else {
				$resourceList.addClass('empty');
				$pager.addClass('hidden');
			}
			$('.left-menu-wrap').removeClass('invisible');
			$('.m-container').removeClass('invisible');
			Util.hideLoading();
		});
	}

	// 生成分页
	function renderPager(pageindex, pagesize, total) {
		if ($pager.pagination()) {
			$pager.pagination('setPageIndex', pageindex);
			$pager.pagination('setPageSize', pagesize);
			$pager.pagination('render', total);
			$(".m-pagination-total").html("共" + Math.ceil(total / pagesize));
		} else {
			$pager.pagination({
				pageIndex: pageindex,
				pageSize: pagesize,
				total: total,
				showPageSizes: true,
				pageSizeItems: [15, 30, 60, 120]
			});
			$pager.on("pageClicked", function (event, data) {
				pageIndex = data.pageIndex;
				defaultPageSize = data.pageSize;
				currentPage = data.pageIndex + 1;
				getResourceList();
			}).on('jumpClicked', function (event, data) {
				pageIndex = data.pageIndex;
				defaultPageSize = data.pageSize;
				currentPage = data.pageIndex + 1;
				getResourceList();
			}).on("pageSizeChanged", function (event, data) {
				pageIndex = data.pageIndex;
				defaultPageSize = data.pageSize;
				currentPage = data.pageIndex + 1;
				getResourceList();
			});
		}
	}

	// 渲染资源列表
	function renderResourceList(data) {
		$.each(data.resultList, function (i, item) {
			if (item.domain === '无') {
				item.domain = '其他';
			}
			$.each(item.type, function (i, typeitem) {
				switch (parseInt(typeitem.type)) {
					case 1:
						typeitem.resourceTypeClass = "table";
						break;
					case 3:
						typeitem.resourceTypeClass = "file";
						break;
					case 4:
						typeitem.resourceTypeClass = "api";
						break;
				}
			});
		});

		resultTmpl.setView({
			listData: data.resultList
		}).renderTo($resourceList[0]);

		resultTmpl2.setView({
			listData: data.resultList
		}).renderTo($resourceList2[0]);

		// 分享
		$('.share-btn').shareConfig({
			Shade: true,
			// 是否显示遮罩层
			Event: 'click',
			// 触发事件
			Content: 'Share',
			// 内容DIV ID
			Title: '分享资源目录'
			// 显示标题
			// codeUrl : data.;
		});
	}


	// 收藏、取消收藏
	$resourceList2.on('click', '.app-btn.collect', function () {
		if (!Config.isLogin) {
			Util.biz.showNoLoginMsg();
			return false;
		}
		var $this = $(this);
		var rowguid = $this.data('guid');
		if (!$this.hasClass('collected')) {
			Util.ajax({
				url: Config.ajaxUrls.collectResource,
				data: {
					rowGuid: rowguid,
					operType: '0',
					type: '1'
				},
				success: function (res) {
					var data = res.custom;
					if (!data.text) {
						layer.msg('<img src="../css/images/collect-success.png" alt="" /><p>收藏成功</p>');
						$this.addClass('collected');
					} else {
						layer.msg(data.text);
					}
				}
			});
		} else {
			layer.confirm('确定取消收藏此资源吗？', function () {
				Util.ajax({
					url: Config.ajaxUrls.collectResource,
					data: {
						rowGuid: rowguid,
						operType: '0',
						type: '0'
					},
					success: function (res) {
						var data = res.custom;
						if (!data.text) {
							layer.msg('已取消收藏');
							$this.removeClass('collected');
						} else {
							layer.msg(data.text);
						}
					}
				});
			});

		}
	});

	function toggleSelected() {
		if ($selectedOptions.find('.selected-option').length) {
			$selectedOptions.closest('.list-option-selected').removeClass('hidden');
			$clearOptions.removeClass('hidden');
		} else {
			$selectedOptions.closest('.list-option-selected').addClass('hidden');
			$clearOptions.addClass('hidden');
		}
	}

	// 绑定事件
	function bindEvent() {
		// 切换筛选
		$body.on('click', '.condition-type1-sec-item>a', function () {
			var $this = $(this),
				$li = $this.closest('li'),
				guid = $li.data('guid'),
				$item = $this.closest('.condition-type1-item'),
				$limit = $li.siblings('.no-limit'),
				field = $item.data('field'),
				guids = $item.data('guid');

			// 10.22新增
			if ($li.hasClass('active') && (field === 'resourceSubject' || field === 'resourceIndustry' || field === 'openType' || field === 'resourcesType')) {
				// 删除筛选条件，查找$selectedOptions下对应的li，点击li下的.delete-icon
				$selectedOptions.find('li[data-guid=' + guid + ']').find('.delete-icon').click();
				return;
			}

			/*if ($li.hasClass('active') && field !== 'registDepartGuid' && field !== 'city') {
				return false;
			}*/

			if (!$this.parents().hasClass('no-limit')) {
				if (!guids) {
					guids = '';
				}
				var $option = $('[data-type="' + field + '"][data-guid="' + guid + '"]', $selectedOptions);
				if ($option.length > 0) {
					$li.removeClass('active');
					$option.remove();
					guids = guids.replace('#' + guid + '#', '');
					if ($('.js-field[data-field="' + field + '"] .condition-type1-sec .active').length === 0) {
						$('.js-field[data-field="' + field + '"].active').removeClass('active');
					}
				} else {
					$li.addClass('active');
					if (field !== 'registDepartGuid' && field !== 'city') {
						var name = $item.find('.condition-type1-name').text() + $this.find('.name').text();
						var option = '<li class="selected-option" data-type="' + field + '" data-guid="' + guid + '"><span title="' + name + '">' + name + '</span><i class="delete-icon"></i></li>';
						$selectedOptions.prepend($(option));
						$clearOptions.removeClass('hidden');
						guids += '#' + guid + '#';
					} else {
						guids = guid;
						// 设区市列表项无ouGuid时，直接使用城市名称作为筛选值
						if (field === 'city' && !guid) {
							guids = $li.find('.name').text().trim();
						}
						// 选择部门时清空设区市条件，选择设区市时清空部门条件
						if (field === 'registDepartGuid') {
							$('.js-field[data-field="city"]').data('guid', '');
						} else if (field === 'city') {
							$('.js-field[data-field="registDepartGuid"]').data('guid', '');
						}
					}
					$item.addClass('active');
					$limit.removeClass('active');
				}
				toggleSelected();
				$item.data('guid', guids);

				pageIndex = 0;
				getResourceList();
			}

			if (!$item.find('.active').length) {
				$item.find('.no-limit').addClass('active');
			}

		});

		// $condition.on('click', '.type-name', function () {
		// 	var $this = $(this),
		// 		$item = $this.closest('.condition-type1-item'),
		// 		$li = $this.closest('li'),
		// 		$limit = $li.siblings('.no-limit');
		// 	$limit.removeClass('active');
		// 	if (!$item.find('.active').length) {
		// 		$item.find('.no-limit').addClass('active');
		// 	}
		// });

		// 兼容带参数的url
		function dealWithParamUrl(e) {
			if (e.text().indexOf('所属主题') > -1) {
				resourceSubject = 'resourceSubject';
			} else if (e.text().indexOf('省直部门') > -1) {
				resourceSubject = 'registDepartGuid';
			} else if (e.text().indexOf('所属行业') > -1) {
				resourceSubject = 'resourceIndustry';
			} else if (e.text().indexOf('所属地市') > -1) {
				resourceSubject = 'city';
			}
		}

		// 兼容带参数的url
		function getUrlParamValue(e) {
			var result = '';
			if (e.text().indexOf('所属主题') > -1) {
				result = resourceSubject;
			} else if (e.text().indexOf('省直部门') > -1) {
				result = registDepartGuid;
			} else if (e.text().indexOf('所属行业') > -1) {
				result = resourceIndustry;
			} else if (e.text().indexOf('所属地市') > -1) {
				result = city;
			}
			return result;
		}

		// 删除已选条件
		$selectedOptions.on('click', '.delete-icon', function (e, norender) {
			var $li = $(this).closest('li'),
				type = $li.data('type'),
				isGuid = $li.data('guid');
			isGuid = typeof (isGuid) !== 'undefined' ? isGuid : $li.data('id');
			var guid = typeof (isGuid) !== 'undefined' ? isGuid : getUrlParamValue($li);
			dealWithParamUrl($li);

			$li.remove();

			if (!$('.selected-option').length) {
				$clearOptions.addClass('hidden');
			}


			var guids = $('.js-field[data-field="' + type + '"]').data('guid');

			guid += '';

			guid = guid.split('#').join('');
			guids = guids.replace('#' + guid + '#', '');
			guids = guids.replace(guid, '');


			$('.js-field[data-field="' + type + '"]').data('guid', guids);
			$('.js-field[data-field="' + type + '"] [data-type="' + guid + '"].active').removeClass('active');
			$('.js-field[data-field="' + type + '"] [data-guid="' + guid + '"].active').removeClass('active');
			// 10.22修改
			if (type === 'resourcesType') {
				if ($('.js-field[data-field="' + type + '"] .active').length === 0) {
					$('.js-field[data-field="' + type + '"]').find('.no-limit').addClass('active');
				}
			} else {
				if ($('.js-field[data-field="' + type + '"] .condition-type1-sec  .active').length === 0) {
					$('.js-field[data-field="' + type + '"]').find('.no-limit').addClass('active');
				}
			}
			toggleSelected();
			if (!norender) {
				pageIndex = 0;
				if ($li.hasClass('left-selected')) {
					var $obj = $resultList.find('.menu-item.active'),
						$field = $obj.parents('.js-field'),
						field = $field.data('field');
					$obj.removeClass('active');
					if (field === 'city') {
						$field.data('guid', 'all');
					} else {
						$field.data('guid', '');
					}
					getResourceList();
					return false;
				}
				getResourceList();
			}
		});

		$clearOptions.on('click', function () {
			var $cityField = $('.js-field[data-field="city"]'),
				$tab = $('.tab-bd').eq(0);
			if (!$tab.hasClass('active')) {
				$cityField.data('guid', 'all');
			} else {
				isDept = 0;
				$cityField.data('guid', '');
			}
			var $obj = $('.tab-bd.active').find('.result-count');
			$obj.trigger('click');
		});


		// 切换资源类型
		/*
		 * $('.js-list').on('click', 'li', function () { var $this = $(this),
		 * $list = $this.closest('.js-list'), field = $list.data('field');
		 * $this.addClass('active').siblings().removeClass('active');
		 * $list.data('guid', $this.data('type'));
		 *
		 * $('[data-type="' + field + '"]', $selectedOptions).remove();
		 *
		 * var option = '<li class="selected-option" data-type="' + field + '"><span>' +
		 * $list.data('name') + '：' + $this.text() + '</span><i
		 * class="delete-icon"></i></li>';
		 * $selectedOptions.append($(option));
		 * $clearOptions.removeClass("hidden"); toggleSelected();
		 *
		 * pageIndex = 0; getResourceList(); });
		 */
		$('.js-list').on('click', 'li', function () {
			var $this = $(this),
				$list = $this.closest('.js-list'),
				guid = $this.data('type'),
				field = $list.data('field');

			if (!$this.hasClass('no-limit')) {
				if ($this.hasClass('active')) {
					// 10.22修改
					$selectedOptions.find('li[data-guid=' + guid + ']').find('.delete-icon').click();
					return;
				}
				
				var searchguid = $list.data('guid');
				if (!searchguid) {
					searchguid = '';
				}

				// 改为多选
				var $option = $('[data-guid="' + guid + '"]', $selectedOptions);
				if ($option.length > 0) {
					$option.remove();
					$this.removeClass('active');

					searchguid = searchguid.replace('#' + guid + '#', '');
				} else {
					$this.addClass('active').siblings('.no-limit').removeClass('active');
					var option = '<li class="selected-option" data-type="' + field + '" data-guid="' + guid + '"><span>' + $list.data('name') + '：' + $this.text() + '</span><i class="delete-icon"></i></li>';
					$selectedOptions.prepend($(option));

					searchguid += '#' + guid + '#';
				}
				$list.data('guid', searchguid);

				$clearOptions.removeClass('hidden');
				toggleSelected();

				pageIndex = 0;


				getResourceList();
			}
		});

		// 选择排序
		$('#sort-select').on('click', '.sort-option', function (evt) {
			var $this = $(this);
			// 清除首页跳转带来的 orderType，否则 getQuery 中会强制覆盖用户选择的排序
			orderType = '';
			$this.siblings('.active').removeClass('active');
			$this.siblings('.asc').removeClass('asc');
			$this.siblings('.desc').removeClass('desc');

			if ($this.hasClass('multi')) {
				$this.addClass('active');
				sortField = '';
			} else {
				sortField = $this.data('field');

				if ($this.hasClass('desc')) {
					$this.removeClass('desc').addClass('asc');
					sortOrder = 'asc';
				} else if ($this.hasClass('asc')) {
					$this.removeClass('asc');
					sortOrder = '';
					sortField = '';
				} else {
					$this.addClass('desc');
					sortOrder = 'desc';
				}
			}
			pageIndex = 0;
			getResourceList();
		});

		// 筛选数据领域和提供机构
		$('.list-option-wrap').on('click', '.list-option-item', function (event) {

			var $this = $(this),
				$container = $this.closest('.list-options'),
				type, guid;

			if (!$this.hasClass('active')) {
				if ($container.length) {
					type = $container[0].id;
					guid = $this.data('id');

					$this.addClass('active').siblings().removeClass('active');

					if (type === 'data-area') { // 数据领域
						resourceSubject = guid;
					} else if (type === 'provide-dep') { // 提供机构
						registDepartGuid = guid;
					}
				}

				getResourceList();
			}
		});

		// 搜索关键字
		$('#search-bar-icon').on('click', function (event) {
			var key = $.trim($('#resourcename').val());

			resourcesName = key;
			getResourceList();

		});

		$('#resourcename').on('keyup', function (event) {
			if (event.which === 13) {
				$('#search-bar-icon').trigger('click');
			}
		});

		// 目录下载
		$('#download-catalog').on('click', function () {
			if (!Config.isLogin) {
				Util.biz.showNoLoginMsg();
				return;
			}
			// gateway 模式下 form 提交无法携带网关 Authorization 头，会被网关 401 拦截，
			// 改走 XHR 携带网关 token 下载；classic 模式下行为不变
			Util.biz.downloadFileByFormParams({
				url: Config.ajaxUrls.getEasyOpenBasicInfoExcel,
				data: {
					token: Util.getStorage().getItem('token'),
					usertype: Util.getStorage().getItem('usertype')
				},
				filename: '公共数据开放平台目录清单.xlsx'
			});
		});

		// 列表页鼠标滑过资源名称
		$resourceList2.on('mouseenter', '.resourceName', function (e) {
			$('.resourceDescribe').addClass('hidden');
			var guid = $(this).data('guid');
			$('#' + guid).removeClass('hidden');
		});

		$resourceList2.on('mouseleave', '.resourceDescribe', function (e) {
			var guid = $(this).data('guid');
			$('#' + guid).addClass('hidden');
		});

		$resourceList2.on('mouseleave', function (e) {
			$('.resourceDescribe').addClass('hidden');
		});

		// 切换部门类型
		// $('#dep-content').on('click', '.conditiontab-hd>li', function () {
		// var $this = $(this),
		// $item = $this.closest('.conditiontab'),
		// type = $this.data('type'),
		// $sec = $item.find('.condition-type1-sec');
		//
		// $this.addClass('active').siblings().removeClass('active');
		//
		// getProvideDep('', type);
		// });
	}


	// 模板引擎
	function loadData($tmpl, data, $el) {
		var rendered = Mustache.render($tmpl.html(), {
			listData: data
		});
		$el.html(rendered);
	}


	// 左侧列表下拉
	// $menuLeft.on('click', '.select-name', function () {
	// 	var $this = $(this),
	// 		$selectItem = $('.select-item'),
	// 		$curItem = $this.parents('.select-item'),
	// 		$siblingsItem = $curItem.siblings('.select-item'),
	// 		$otherList = $siblingsItem.find('.dropdown-list'),
	// 		$dropList = $curItem.find('.dropdown-list');
	// 	if ($curItem.hasClass('active')) {
	// 		// 收起
	// 		$curItem.removeClass('active');
	// 		$dropList.slideUp();
	// 	} else {
	// 		// 展开
	// 		$dropList.slideDown();
	// 		$otherList.slideUp();
	// 		$selectItem.removeClass('active');
	// 		$curItem.addClass('active');
	// 		// 刷新滚动条
	// 		// $dropList.getNiceScroll().resize();
	// 	}
	// }).on('click', '.dropdown-item', function () {
	// 	var $this = $(this);
	// 	$('.dropdown-item').removeClass('active');
	// 	$this.addClass('active');
	// });

	function initPage() {
		getResourceCount(''); //获取右上
		// getResourceList() 在 accessProvideDep() 回调中调用，确保部门数据加载完毕后再加载列表
		getProvideDep('', 0);
		bindEvent();
	}

	initPage();

})();
