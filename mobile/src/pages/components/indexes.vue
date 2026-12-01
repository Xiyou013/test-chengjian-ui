<template>
    <view class="pilot">
        <view class="wrap">
            <view class="custom-navbar">
            </view>
            <c-indexes :default-current="defaultCurrent" :index-list="indexList" :sticky-offset="stickyOffset"
                @select="onSelect" @change="onChange">
                <template v-for="(item, index) in list" :key="index">
                    <c-indexes-anchor :index="item.index" />

                    <c-cell-group>
                        <c-cell v-for="(city, index1) in item.children" :key="index1" :title="city"
                            aria-role="button" />
                    </c-cell-group>
                </template>
            </c-indexes>
        </view>
    </view>
</template>

<script setup lang="ts">
import { getCurrentInstance, onBeforeUnmount, onMounted, ref } from 'vue';
import { onPageScroll } from '@dcloudio/uni-app';
import {
    CIndexes,
    CIndexesAnchor,
    CCell,
    CCellGroup,
    handlePageScroll,
    type CIndexesProps,
} from '@chengjian/foundation-uniapp';

const defaultCurrent: NonNullable<CIndexesProps['current']> = 'B';
const list: Array<{ index: string | number; children: string[] }> = [
    {
        index: 'A',
        children: ['阿坝', '阿拉善', '阿里', '安康', '安庆', '鞍山', '安顺', '安阳', '澳门'],
    },
    {
        index: 'B',
        children: [
            '北京',
            '白银',
            '保定',
            '宝鸡',
            '保山',
            '包头',
            '巴中',
            '北海',
            '蚌埠',
            '本溪',
            '毕节',
            '滨州',
            '百色',
            '亳州',
        ],
    },
    {
        index: 'C',
        children: [
            '重庆',
            '成都',
            '长沙',
            '长春',
            '沧州',
            '常德',
            '昌都',
            '长治',
            '常州',
            '巢湖',
            '潮州',
            '承德',
            '郴州',
            '赤峰',
            '池州',
            '崇左',
            '楚雄',
            '滁州',
            '朝阳',
        ],
    },
    {
        index: 'D',
        children: [
            '大连',
            '东莞',
            '大理',
            '丹东',
            '大庆',
            '大同',
            '大兴安岭',
            '德宏',
            '德阳',
            '德州',
            '定西',
            '迪庆',
            '东营',
        ],
    },
    {
        index: 'E',
        children: ['鄂尔多斯', '恩施', '鄂州'],
    },
    {
        index: 'F',
        children: ['福州', '防城港', '佛山', '抚顺', '抚州', '阜新', '阜阳'],
    },
    {
        index: 'G',
        children: ['广州', '桂林', '贵阳', '甘南', '赣州', '甘孜', '广安', '广元', '贵港', '果洛'],
    },
    {
        index: 'J',
        children: ['揭阳', '吉林', '晋江', '吉安', '胶州', '嘉兴', '济南', '鸡西', '荆州', '江门', '基隆'],
    },
    {
        index: 'K',
        children: ['昆明', '开封', '康定', '喀什'],
    },
];
const indexList = ref<NonNullable<CIndexesProps['indexList']>>([]);
const stickyOffset = ref<number>(0);
onPageScroll((event) => handlePageScroll(event));
const instance = getCurrentInstance();
let measureTimer: ReturnType<typeof setTimeout> | undefined;
onMounted(() => {
    indexList.value = list.map((item) => item.index);
    measureTimer = setTimeout(getCustomNavbarHeight, 30);
});
onBeforeUnmount(() => {
    if (measureTimer !== undefined) clearTimeout(measureTimer);
});
const onChange: NonNullable<CIndexesProps['onChange']> = (event) => {
    const { index } = event;
    console.log('change:', index);
};
const onSelect: NonNullable<CIndexesProps['onSelect']> = (event) => {
    const { index } = event;
    console.log('select:', index);
};
const getCustomNavbarHeight = (): void => {
    if (!instance?.proxy) return;
    const query = uni.createSelectorQuery().in(instance.proxy);
    query.select('.custom-navbar').boundingClientRect();
    query.exec((result: Array<UniApp.NodeInfo | null>) => {
        stickyOffset.value = result[0]?.height ?? 0;
    });
};
</script>

<style lang="less" scoped></style>