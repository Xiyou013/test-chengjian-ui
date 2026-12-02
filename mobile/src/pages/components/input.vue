<script setup lang="ts">
import MobileShell from '../../components/MobileShell.vue'
import { ref, reactive, onBeforeUnmount, shallowRef } from 'vue';
import {
  CCalendar, CIcon, formatCalendarTimestamp as formatTimestamp, CCell, CCascader
  , CCheckboxGroup, CCheckbox, CButton, CColorPicker, CDateTimePicker, CSwitch, CRadioGroup
  , CRate, CStepper, CTextarea, CUpload, CForm, CFormItem, CInput, CRadio, canUseVirtualHost
  , CPicker, CPickerItem, pickerAreaList, CSearch, CSlider, CTreeSelect
} from '@chengjian/foundation-uniapp';
import type {
  CCalendarProps, CCascaderProps, CheckboxGroupValue, CCheckboxGroupProps, CColorPickerProps
  , CDateTimePickerProps, CUploadFile, FormInstanceFunctions, FormRules, SubmitContext, CPickerChangeContext
  , CPickerPickContext, PickerValue, RadioValue, CRadioGroupProps, CSearchProps, CSliderProps
  , CTreeSelectProps, TreeSelectValue
} from '@chengjian/foundation-uniapp';

import wordmarkUrl from '@chengjian/foundation-uniapp/examples/assets/autocomplete-wordmark.png';

//calendar日历
const visible = ref(false);
const value = ref<number[]>([new Date(2026, 11, 5).getTime(), new Date(2026, 11, 10).getTime()]);
const minDate = new Date(2026, 10, 1).getTime();
const maxDate = new Date(2026, 12, 1).getTime();

// cascader级联选择器
const handleConfirm: NonNullable<CCalendarProps['onConfirm']> = (event) => {
  if (Array.isArray(event.value)) value.value = event.value;
  console.log(event.value);
};

// checkbox多选框
const data = {
  areaList: [
    {
      label: '北京市',
      value: '110000',
      children: [
        {
          value: '110100',
          label: '北京市',
          children: [
            { value: '110101', label: '东城区' },
            { value: '110102', label: '西城区' },
            { value: '110105', label: '朝阳区' },
            { value: '110106', label: '丰台区' },
            { value: '110107', label: '石景山区' },
            { value: '110108', label: '海淀区' },
            { value: '110109', label: '门头沟区' },
            { value: '110111', label: '房山区' },
            { value: '110112', label: '通州区' },
            { value: '110113', label: '顺义区' },
            { value: '110114', label: '昌平区' },
            { value: '110115', label: '大兴区' },
            { value: '110116', label: '怀柔区' },
            { value: '110117', label: '平谷区' },
            { value: '110118', label: '密云区' },
            { value: '110119', label: '延庆区' },
          ],
        },
      ],
    },
    {
      label: '上海市',
      value: '310000',
      children: [
        {
          value: '310100',
          label: '上海市',
          children: [
            { value: '310101', label: '黄浦区' },
            { value: '310104', label: '徐汇区' },
            { value: '310105', label: '长宁区' },
            { value: '310106', label: '静安区' },
            { value: '310107', label: '普陀区' },
            { value: '310109', label: '虹口区' },
            { value: '310110', label: '杨浦区' },
            { value: '310112', label: '闵行区' },
            { value: '310113', label: '宝山区' },
            { value: '310114', label: '嘉定区' },
            { value: '310115', label: '浦东新区' },
          ],
        },
      ],
    },
    {
      label: '广东省',
      value: '440000',
      children: [
        {
          value: '440100',
          label: '广州市',
          children: [
            { value: '440103', label: '荔湾区' },
            { value: '440104', label: '越秀区' },
            { value: '440105', label: '海珠区' },
            { value: '440106', label: '天河区' },
            { value: '440111', label: '白云区' },
          ],
        },
        {
          value: '440300',
          label: '深圳市',
          children: [
            { value: '440303', label: '罗湖区' },
            { value: '440304', label: '福田区' },
            { value: '440305', label: '南山区' },
            { value: '440306', label: '宝安区' },
            { value: '440307', label: '龙岗区' },
          ],
        },
      ],
    },
  ],
};
const options: NonNullable<CCascaderProps['options']> = data.areaList;
const note = ref<string>('请选择地址');
const visible_cascader = ref<boolean>(false);
const value__cascader = ref<NonNullable<CCascaderProps['value']>>('');
const showCascader: () => void = () => {
  visible_cascader.value = true;
};
const onPick: NonNullable<CCascaderProps['onPick']> = (e) => {
  console.log('pick: ', e);
};
const onChange: NonNullable<CCascaderProps['onChange']> = (e) => {
  const { selectedOptions, value: selectedValue } = e;
  value__cascader.value = selectedValue;
  note.value = selectedOptions.map((item) => item.label).join('/');
  visible_cascader.value = false;
};

// colorpicker颜色选择器
defineOptions({ options: { styleIsolation: 'shared' } });
const boxCustomStyle = 'padding: 16px; display: flex; justify-content: space-between; flex-wrap: wrap; background-color: var(--td-bg-color-container, #fff);';
const current = ref<CheckboxGroupValue>(['checkbox1', 'checkbox2']);
const onChange_check: NonNullable<CCheckboxGroupProps['onChange']> = (event) => {
  // 从半选切到全选时，组件也会返回「全选」项的空值。
  current.value = event.value.filter((value) => value !== '');
  console.log('change: ', event);
};

// datetimepicker时间选择器
const visible_color = ref<boolean>(false);
const onChange_color: NonNullable<CColorPickerProps['onChange']> = (event) => console.log('change', event);
const onPaletteBarChange: NonNullable<CColorPickerProps['onPaletteBarChange']> = (event) => console.log('onPaletteBarChange', event);
const handlePopup = (): void => { visible_color.value = true; };

const calendarMonth = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
type DateField = 'date';
const mode = ref<DateField>();
const values = reactive<Record<DateField, NonNullable<CDateTimePickerProps['value']>>>({
  date: new Date('2021-12-23').getTime(),
});
const texts = reactive<Record<DateField, string>>({ date: '' });
const visible_date = reactive<Record<DateField, boolean>>({ date: false });
const showPicker = (field: DateField): void => { mode.value = field; visible_date[field] = true; };
const hidePicker = (): void => { if (mode.value) visible_date[mode.value] = false; };
const onConfirm: NonNullable<CDateTimePickerProps['onChange']> = (event) => {
  if (!mode.value) return;
  values[mode.value] = event.value;
  texts[mode.value] = String(event.value);
  console.log('confirm', event.value);
};
let usingCustomNavbar: boolean = true;
// #ifdef MP-ALIPAY
usingCustomNavbar = false;
// #endif
const popupProps: NonNullable<CDateTimePickerProps['popupProps']> = { usingCustomNavbar };
const filter: NonNullable<CDateTimePickerProps['filter']> = (type, options) => {
  if (type === 'year') {
    return options.sort((a, b) => Number(b.value) - Number(a.value));
  }
  return options;
};
const formatter: NonNullable<CDateTimePickerProps['formatter']> = (item, index) => {
  if (index === 1) {
    const label = item.label.slice(0, -1);
    return {
      value: item.value,
      label: calendarMonth[Number(label) - 1],
    };
  }
  if (index === 2) {
    const [dateValue, weekValue] = item.label.split(' ');
    const dateSuffixes: Record<string, string> = {
      1: 'st',
      2: 'nd',
      3: 'rd',
    };
    const weekMap: Record<string, string> = {
      周一: 'Mon.',
      周二: 'Tues.',
      周三: 'Wed.',
      周四: 'Thurs.',
      周五: 'Fri.',
      周六: 'Sat.',
      周日: 'Sun.',
    };
    const label = dateValue.slice(0, -1);
    return {
      value: item.value,
      label: `${label}${dateSuffixes[label] || 'th'} ${weekMap[weekValue]}`,
    };
  }
  return {
    value: item.value,
    label: item.label?.slice(0, -1),
  };
};
const onColumnChange: NonNullable<CDateTimePickerProps['onPick']> = (event) => console.log('pick', event.value);
const handleClose: NonNullable<CDateTimePickerProps['onClose']> = (event) => console.log('handleClose:', event);

// form表单
const switchValue = ref(false);
// const props = defineProps<{ disabled?: boolean }>();
const form = ref<Pick<FormInstanceFunctions, 'reset' | 'submit'> | null>(null);
const useVirtualHost = canUseVirtualHost();
const visibleDatePicker = ref(false);
const visibleCascader = ref(false);
const initialPhotos: CUploadFile[] = [
  {
    url: wordmarkUrl,
    name: 'uploaded1.png',
    type: 'image',
  },
  {
    url: wordmarkUrl,
    name: 'uploaded2.png',
    type: 'image',
  },
];
const formData = ref({
  name: '',
  password: '',
  gender: '',
  birth: '2020-01-01',
  address: {
    city: '',
  },
  age: 3,
  description: 2,
  resume: '',
  photo: initialPhotos,
});
const gridConfig = {
  column: 3,
};
const rules: FormRules = {
  name: [{ pattern: '[a-zA-Z]{8}', validator: (val: unknown) => typeof val === 'string' && val.length === 8, message: '只能输入8个字符英文' }],
  password: [
    { validator: (val: unknown) => typeof val === 'string' && val.length > 6, message: '密码须大于 6 个字符。请补全密码后重新提交，已填写的其他字段会保留。' },
  ],
  description: [{ validator: (val: unknown) => typeof val === 'number' && val > 3, message: '分数过低会影响整体评价' }],
  gender: [{ validator: (val: unknown) => val !== '', message: '不能为空' }],
  birth: [{ validator: (val: unknown) => val !== '', message: '不能为空' }],
  'address.city': [{ validator: (val: unknown) => val !== '', message: '不能为空' }],
  resume: [{ validator: (val: unknown) => val !== '', message: '不能为空' }],
};
function onReset({ formData: values }: { formData: Record<string, unknown> }) {
  Object.assign(formData.value, values);
}
function onSubmit(result: SubmitContext) {
  console.log('[onSubmit]: ', result);
}
function showCascader_form() {
  if (switchValue.value) return;
  visibleCascader.value = true;
  uni.hideKeyboard();
}
const onChangeCascader: NonNullable<CCascaderProps['onChange']> = ({ selectedOptions }) => {
  formData.value.address.city = selectedOptions.map((item) => item.label).join('/');
  visibleCascader.value = false;
};
function showDatePicker() {
  if (switchValue.value) return;
  visibleDatePicker.value = true;
  uni.hideKeyboard();
}
function onChangeDatePicker({ value }: { value: string | number }) {
  formData.value.birth = String(value);
  visibleDatePicker.value = false;
}
function onUploadFail(error: unknown) {
  console.log('[onFail]: ', error);
}
function onSuccess({ files }: { files: CUploadFile[] }) {
  formData.value.photo = [...files];
}
function onRemove({ index }: { index: number }) {
  formData.value.photo.splice(index, 1);
}

// input输入框
const textPassword = '123456';
function onClear() {
  console.log('clear input');
}

// picker选择器
let usingCustomNavbar_picker: boolean = true;
// #ifdef MP-ALIPAY
usingCustomNavbar_picker = false;
// #endif
const areaText = ref('');
const areaVisible = ref(false);
const areaValue = ref<PickerValue[]>([]);
const options_picker = (entries: Record<string, string>) =>
  Object.entries(entries).map(([value, label]) => ({ value, label }));
const provinces = options_picker(pickerAreaList.provinces);
const allCities = options_picker(pickerAreaList.cities);
const allCounties = options_picker(pickerAreaList.counties);
const citiesFor = (province: string) => allCities.filter(({ value }) => value.startsWith(province.slice(0, 2)));
const countiesFor = (city: string) => allCounties.filter(({ value }) => value.startsWith(city.slice(0, 4)));
const cities = ref(citiesFor(provinces[0].value));
const counties = ref(countiesFor(cities.value[0].value));
function selectProvince(province: string) {
  cities.value = citiesFor(province);
  counties.value = cities.value.length ? countiesFor(cities.value[0].value) : [];
}
function onColumnChange_picker(event: CPickerPickContext) {
  const { column, index } = event;
  if (column === 0 && provinces[index]) selectProvince(provinces[index].value);
  if (column === 1 && cities.value[index]) counties.value = countiesFor(cities.value[index].value);
  console.log('pick:', event);
}
function onPickerChange(event: CPickerChangeContext) {
  areaValue.value = event.value;
  areaText.value = event.label.join(' ');
  areaVisible.value = false;
  console.log('picker confirm:', event);
}
function onPickerCancel() {
  areaVisible.value = false;
  if (!areaValue.value.length) selectProvince(provinces[0].value);
}

// radio单选框
const virtualHost = canUseVirtualHost();
const cardIconClass = virtualHost ? '' : 'card__icon';
const cardIconTClass = virtualHost ? 'card__icon' : '';
const value_radio = ref<RadioValue>(0);
const onChange_radio: NonNullable<CRadioGroupProps['onChange']> = (event) => {
  value_radio.value = event.value;
  console.log('[change] e:', event);
};

// rate评分
const value_rate = ref(3.5);
const texts_rate = ['1分', '2分', '3分', '4分', '5分'];

// search搜索框
const resultList = ref<string[]>([]);
const suggestions = [
  'chengjian-vue',
  'chengjian-react',
  'chengjian-miniprogram',
  'chengjian-angular',
  'chengjian-mobile-vue',
  'chengjian-mobile-react',
];
const onChangeValue: NonNullable<CSearchProps['onChange']> = ({ value }) => {
  resultList.value = value ? suggestions.filter((suggestion) => suggestion.includes(value)) : [];
};

// slider滑动选择器
const value_slider = ref<NonNullable<CSliderProps['value']>>(35);
const handleChange: NonNullable<CSliderProps['onChange']> = (e) => {
  value_slider.value = e.value;
};
const marks: NonNullable<CSliderProps['marks']> = {
  0: '0',
  20: '20',
  40: '40',
  60: '60',
  80: '80',
  100: '100',
};

// switch开关
const defaultVal = ref(true);

// textarea文本框
const style = 'height: 248rpx';

// treeselect树形选择器
type Option = { label: string; value: string; children?: Option[] };
const areaList = {
  provinces_tree: {
    110000: '北京市',
    440000: '广东省',
  },
  cities_tree: {
    110100: '北京市',
    440100: '广州市',
    440200: '韶关市',
    440300: '深圳市',
    440400: '珠海市',
    440500: '汕头市',
    440600: '佛山市',
  },
  counties_tree: {
    110101: '东城区',
    110102: '西城区',
    110105: '朝阳区',
    110106: '丰台区',
    110107: '石景山区',
    110108: '海淀区',
    110109: '门头沟区',
    110111: '房山区',
    110112: '通州区',
    110113: '顺义区',
    110114: '昌平区',
    110115: '大兴区',
    110116: '怀柔区',
    110117: '平谷区',
    110118: '密云区',
    110119: '延庆区',
    440103: '荔湾区',
    440104: '越秀区',
    440105: '海珠区',
    440106: '天河区',
    440111: '白云区',
    440112: '黄埔区',
    440113: '番禺区',
    440114: '花都区',
    440115: '南沙区',
    440117: '从化区',
    440118: '增城区',
    440203: '武江区',
    440204: '浈江区',
    440205: '曲江区',
    440222: '始兴县',
    440224: '仁化县',
    440229: '翁源县',
    440232: '乳源瑶族自治县',
    440233: '新丰县',
    440281: '乐昌市',
    440282: '南雄市',
    440303: '罗湖区',
    440304: '福田区',
    440305: '南山区',
    440306: '宝安区',
    440307: '龙岗区',
    440308: '盐田区',
    440309: '龙华区',
    440310: '坪山区',
    440311: '光明区',
    440402: '香洲区',
    440403: '斗门区',
    440404: '金湾区',
    440507: '龙湖区',
    440511: '金平区',
    440512: '濠江区',
    440513: '潮阳区',
    440514: '潮南区',
    440515: '澄海区',
    440523: '南澳县',
    440604: '禅城区',
    440605: '南海区',
    440606: '顺德区',
    440607: '三水区',
    440608: '高明区',
  },
};
const { provinces_tree, cities_tree, counties_tree } = areaList;
const options_tree: Option[] = Object.entries(provinces_tree).map(([province, label]) => ({
  label,
  value: province,
  children: Object.entries(cities_tree)
    .filter(([city]) => city.startsWith(province.slice(0, 2)))
    .map(([city, cityLabel]) => ({
      label: cityLabel,
      value: city,
      children: Object.entries(counties_tree)
        .filter(([county]) => county.startsWith(city.slice(0, 4)))
        .map(([county, countyLabel]) => ({ label: countyLabel, value: county })),
    })),
}));
const value_tree = shallowRef<TreeSelectValue>(['110000', '110100', ['110101']]);
const onChange_tree: NonNullable<CTreeSelectProps['onChange']> = (event) => {
  value_tree.value = event.value;
  console.log('change: ', event);
};

// upload上传
const originFiles = ref<CUploadFile[]>([
  {
    url: wordmarkUrl,
    name: 'uploaded1.png',
    type: 'image',
    status: 'loading',
  },
  {
    url: wordmarkUrl,
    name: 'uploaded2.png',
    type: 'image',
    percent: 68,
    status: 'loading',
  },
  {
    url: wordmarkUrl,
    name: 'uploaded3.png',
    type: 'image',
    status: 'reload',
  },
  {
    url: wordmarkUrl,
    name: 'uploaded4.png',
    type: 'image',
    status: 'failed',
  },
]);
const gridConfig_upload = {
  column: 4,
  width: 160,
  height: 160,
};
function handleSuccess({ files }: { files: CUploadFile[] }) {
  originFiles.value = files;
}
function handleRemove({ index }: { index: number }) {
  originFiles.value.splice(index, 1);
}

function handleClick({ file }: { file: CUploadFile }) {
  console.log(file);
}
function handleDrop({ files }: { files: CUploadFile[] }) {
  originFiles.value = files;
}
</script>

<template>
  <MobileShell current="input">
    <view class="pilot">
      <c-calendar v-model:visible="visible" :value="value" :min-date="minDate" :max-date="maxDate" type="range"
        @confirm="handleConfirm" />

      <view class="wrapper" @click="visible = true">
        <view class="wrapper__left">
          {{ formatTimestamp(value[0]) }}
        </view>
        <c-icon class="wrapper__center" name="swap-right" size="40rpx" />
        <view class="wrapper__right">
          {{ formatTimestamp(value[1]) }}
        </view>
      </view>
    </view>
    <view class="pilot">
      <c-cell title="地址" :note="note" arrow @click="showCascader" />

      <c-cascader :visible="visible_cascader" :value="value__cascader" :options="options" title="请选择地址" filterable
        filter-placeholder="搜索省/市/区" @update:visible="(e) => (visible_cascader = e)" @change="onChange"
        @pick="onPick" />
    </view>
    <view class="pilot">
      <c-checkbox-group :custom-style="boxCustomStyle" borderless :value="current" @change="onChange_check">
        <c-checkbox :block="false" check-all value="" label="全选" />
        <c-checkbox :block="false" value="checkbox1" label="多选标题" />
        <c-checkbox :block="false" value="checkbox2" label="多选标题" />
        <c-checkbox :block="false" value="checkbox3" label="上限四字" />
      </c-checkbox-group>
    </view>
    <view class="pilot">
      <c-color-picker :visible="visible_color" use-popup enable-alpha type="multiple"
        @update:visible="(e) => (visible_color = e)" @change="onChange_color"
        @palette-bar-change="onPaletteBarChange" />

      <c-button block size="large" variant="outline" theme="primary" t-class="wrapper" @click="handlePopup">
        弹窗形式的颜色选择器
      </c-button>
    </view>
    <view class="pilot">
      <c-cell title="选择日期" hover :note="texts.date || ''" arrow data-mode="date" class="test" t-class="panel-item"
        @click="showPicker('date')" />

      <!-- 年月日 -->
      <c-date-time-picker :visible="visible_date.date" auto-close title="选择日期" show-week mode="date"
        :default-value="values.date" format="YYYY-MM-DD ddd" :filter="filter" :formatter="formatter"
        :popup-props="popupProps" @update:visible="(e) => (visible_date.date = e)" @change="onConfirm"
        @pick="onColumnChange" @cancel="hidePicker" @close="handleClose" />
    </view>
    <view class="pilot">
      <c-input class="extra" :maxcharacter="10" label="标签文字" placeholder="请输入文字" tips="最多十个字">
        <template #extra>
          <c-button theme="primary" size="extra-small"> 操作按钮 </c-button>
        </template>
      </c-input>
      <c-input prefix-icon="app" placeholder="请输入文字" clearable @clear="onClear" />
      <c-input label="输入密码" type="password" :value="textPassword"
        :suffix-icon="{ name: 'browse-off', ariaLabel: '密码' }" />
    </view>
    <view class="pilot">
      <c-cell title="选择地区" arrow hover :note="areaText" @click="areaVisible = true" />

      <c-picker v-model:visible="areaVisible" :value="areaValue" title="选择地区"
        :using-custom-navbar="usingCustomNavbar_picker" @change="onPickerChange" @pick="onColumnChange_picker"
        @cancel="onPickerCancel">
        <c-picker-item :options="provinces" />
        <c-picker-item :options="cities" />
        <c-picker-item :options="counties" />
      </c-picker>
    </view>
    <view class="pilot">
      <view>
        <c-radio :default-checked="true" allow-uncheck icon="line" label="单选" relation-key="-1" />

        <view class="gutter" style="height: 32rpx" />

        <c-radio :default-checked="true" allow-uncheck icon="dot" label="单选" relation-key="-1" />
      </view>
      <c-radio-group :value="value_radio" allow-uncheck @change="onChange_radio">
        <view v-for="(_, index) in 3" :key="index" :class="'card ' + (value_radio == index ? 'card--active' : '')">
          <c-icon v-if="value_radio == index" name="check" :t-class="cardIconTClass" :class="cardIconClass" />

          <c-radio :value="index" label="单选" content="描述信息描述信息描述信息描述信息描述信息" icon="none" borderless />
        </view>
      </c-radio-group>
    </view>
    <view class="pilot">
      <view class="demo-desc"> 只可选半星时 </view>

      <view class="demo-rate">
        <view class="demo-rate__title"> 点击或滑动 </view>
        <c-rate :default-value="value_rate" allow-half :texts="texts_rate" />
      </view>
    </view>
    <view class="pilot">
      <view class="example-search">
        <c-search placeholder="输入chengjian，有预览结果" :result-list="resultList" @change="onChangeValue" />
      </view>
    </view>
    <view class="pilot">
      <view class="wrapper">
        <c-slider :value="value_slider" label="${value_slider}" @change="handleChange" />
      </view>
      <view class="demo-desc"> 带刻度双游标滑块 </view>

      <view class="wrapper">
        <c-slider range :default-value="[20, 60]" :marks="marks" :step="20" />
      </view>
    </view>
    <view class="pilot">
      <view class="stepper-example">
        <c-stepper default-value="3" theme="filled" />
        <c-stepper default-value="3" theme="outline" />
        <c-stepper default-value="3" :min="2" :max="10" />
      </view>
    </view>
    <view class="pilot">
      <c-cell title="带文字开关">
        <template #note>
          <c-switch :value="defaultVal" :label="['开', '关']" @change="defaultVal = Boolean($event.value)" />
        </template>
      </c-cell>

      <c-cell title="带图标开关" :bordered="false">
        <template #note>
          <c-switch :default-value="true" :icon="['check', 'close']" />
        </template>
      </c-cell>
      <view class="custom-color">
        <c-cell title="自定义颜色开关" :bordered="false">
          <template #note>
            <c-switch :default-value="true" />
          </template>
        </c-cell>
      </view>
    </view>
    <view class="pilot">
      <view class="textarea-example">
        <text class="textarea-example__label"> 标签文字 </text>
        <c-textarea t-class="external-class" placeholder="请输入文字" bordered :maxlength="100"
          :disable-default-padding="true" indicator :custom-style="style" />
      </view>
    </view>
    <view class="pilot">
      <c-tree-select :options="options_tree" :value="value_tree" multiple @change="onChange_tree" />
    </view>
    <view class="pilot">
      <view>
        <c-upload draggable :media-type="['video', 'image']" :files="originFiles" :image-props="{ mode: 'aspectFit' }"
          :grid-config="gridConfig_upload" @success="handleSuccess" @remove="handleRemove" @click="handleClick"
          @drop="handleDrop" />
        <view class="upload-order" aria-live="polite">
          <text>当前顺序：</text>
          <text v-for="(file, index) in originFiles" :key="index" class="upload-order__item">
            {{ index + 1 }}. {{ file.name }}
          </text>
        </view>
      </view>
    </view>
    <view class="pilot">
      <c-cell title="禁用态">
        <template #note>
          <c-switch :value="switchValue" @change="({ value }) => (switchValue = Boolean(value))" />
        </template>
      </c-cell>
      <c-form ref="form" class="form" :data="formData" :rules="rules" reset-type="initial" show-error-message
        scroll-to-first-error="smooth" label-align="left" :label-width="85" content-align="right" @reset="onReset"
        @submit="onSubmit">
        <c-form-item label="用户名" name="name" help="输入用户名" content-align="left">
          <c-input :value="formData.name" :disabled="switchValue" borderless placeholder="请输入用户名" data-field="name"
            style="flex: 1" @update:value="(value) => (formData.name = String(value))" />
        </c-form-item>

        <c-form-item label="密码" name="password" content-align="left">
          <c-input :value="formData.password" :disabled="switchValue" borderless type="password" :clearable="false"
            placeholder="请输入密码" data-field="password" style="flex: 1"
            @change="({ value }) => (formData.password = String(value))" />
        </c-form-item>

        <c-form-item label="性别" name="gender">
          <c-radio-group :value="formData.gender" :disabled="switchValue" t-class="box" style="flex: 1" borderless
            @change="({ value }) => (formData.gender = String(value))">
            <c-radio :block="false" name="radio" value="man" label="男" />
            <c-radio :block="false" name="radio" value="women" label="女" />
            <c-radio :block="false" name="radio" value="secret" label="保密" />
          </c-radio-group>
        </c-form-item>

        <c-form-item arrow label="生日" name="birth" content-align="right">
          <c-input :value="formData.birth" :disabled="switchValue" borderless align="right" placeholder="请选择生日" readonly
            data-field="birth" style="flex: 1" @click="showDatePicker" />
          <c-date-time-picker v-model:visible="visibleDatePicker" auto-close title="选择生日" mode="date"
            :default-value="formData.birth" format="YYYY-MM-DD" @change="onChangeDatePicker" />
        </c-form-item>

        <c-form-item arrow label="籍贯" name="address.city" content-align="right">
          <c-input :value="formData.address.city" :disabled="switchValue" borderless align="right" placeholder="请选择籍贯"
            readonly style="flex: 1" @click="showCascader_form" />

          <c-cascader v-model:visible="visibleCascader" value="120119" title="选择地址" :options="options"
            @change="onChangeCascader" />
        </c-form-item>

        <c-form-item label="年限" name="age" content-align="right">
          <c-stepper :value="formData.age" :disabled="switchValue" theme="filled"
            @change="({ value }) => (formData.age = value)" />
        </c-form-item>

        <c-form-item label="自我评价" name="description" content-align="right">
          <c-rate :value="formData.description" :disabled="switchValue" variant="filled" allow-half :gap="8"
            @change="({ value }) => (formData.description = value)" />
        </c-form-item>

        <c-form-item label="个人简介" name="resume">
          <c-textarea :disabled="switchValue" t-class="textarea" indicator :maxlength="50" placeholder="请输入个人简介"
            style="flex: 1" v-model:value="formData.resume" />
        </c-form-item>

        <c-form-item label="上传照片" name="photo">
          <c-upload t-class="upload" :files="formData.photo" :disabled="switchValue" :max="6" :grid-config="gridConfig"
            :image-props="{ mode: 'aspectFit' }" @fail="onUploadFail" @success="onSuccess" @remove="onRemove" />
        </c-form-item>

        <view class="button-group">
          <c-button theme="primary" type="submit" size="large" :style="!useVirtualHost ? 'flex: 1;display: flex;' : ''"
            custom-style="flex: 1;margin-right: 16px;height: 40px;" @click="form?.submit()">
            提交
          </c-button>
          <c-button theme="default" variant="base" type="reset" size="large"
            :style="!useVirtualHost ? 'flex: 1;display: flex;' : ''" custom-style="flex: 1;height: 40px;"
            @click="form?.reset()">
            重置
          </c-button>
        </view>
      </c-form>
    </view>
    <view class="pilot">

    </view>
    <view class="pilot">

    </view>
  </MobileShell>
</template>

<style lang="less" scoped>
.pilot {
  padding: 10px;
  background: white;
  border: 1px solid #e5e6eb;
  border-radius: 8px;
}

.wrapper {
  background-color: var(--td-bg-color-container);
  padding: 32rpx;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.wrapper__center {
  color: var(--td-text-color-placeholder);
}

.wrapper__left,
.wrapper__right {
  width: 240rpx;
  color: var(--td-text-color-primary);
  font-size: 32rpx;
  font-weight: 600;
  line-height: 48rpx;
}

.wrapper__right {
  text-align: right;
}

// form表单
.form-horizontal-demo :deep(.t-form__item-help.t-form__controls--right),
.form-horizontal-demo :deep(.t-form__item-extra.t-form__controls--right) {
  text-align: left;
}

:deep(.box) {
  width: 100%;
  display: flex;
  justify-content: space-between;
}

.form {}

:deep(.upload) {
  width: 100%;
}

/* .upload {
    width: 100%;
} */
:deep(.textarea) {
  height: 200rpx;
  width: 100%;
  --textarea-vertical-padding: 0;
  --td-textarea-horizontal-padding: 0;
  padding: 0 !important;
}

:deep(.textarea .t-textarea) {
  padding: 0 !important;
}

.button-group {
  background-color: var(--bg-color-demo, #fff);
  box-sizing: border-box;
  padding: 32rpx;
  display: flex;
  justify-content: space-between;
  position: relative;
  border-bottom: 1rpx solid var(--td-component-stroke, #e7e7e7);
}

/* .button-group :deep(.t-button) {
    height: 80rpx;
    flex: 1;
}
.button-group :deep(.t-button:not(:last-child)) {
    margin-right: 32rpx;
} */

// radio单选框
.card {
  position: relative;
  margin: 32rpx;
  border-radius: 12rpx;
  overflow: hidden;
  box-sizing: border-box;
  border: 3rpx solid var(--td-bg-color-container, #fff);
}

.card--active {
  border-color: var(--td-brand-color, #0052d9);
}

.card--active::after {
  content: '';
  display: block;
  position: absolute;
  left: 0;
  top: 0;
  width: 0;
  border-width: 28px 28px 28px 0;
  border-style: solid;
  border-color: var(--td-brand-color, #0052d9) transparent transparent transparent;
}

.card__icon {
  color: var(--td-bg-color-container, #fff);
  position: absolute;
  left: 1.5px;
  top: 1.5px;
  z-index: 1;
  font-size: 16px;
}

// rate单选框
.demo-rate {
  background-color: var(--bg-color-demo);
  color: var(--td-text-color-primary);
  height: 96rpx;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 32rpx;
  margin-top: 32rpx;
  margin-bottom: 32rpx;
}

.demo-rate__title {
  font-size: 16px;
}

// slider滑动选择器
.wrapper {
  background: var(--bg-color-demo);
  padding: 0 12rpx;
}

// stepper进步器
.stepper-example {
  padding: 32rpx;
  display: flex;
  background-color: var(--bg-color-demo);
  justify-content: space-between;
}

// switch开关
.custom-color {
  --td-switch-checked-color: #00a870;
}

// upload上传
.upload-order {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 12px;
  margin-top: 12px;
  font-size: 12px;
  line-height: 18px;
  color: var(--td-text-color-secondary);
}
.upload-order__item {
  overflow-wrap: anywhere;
}
</style>
