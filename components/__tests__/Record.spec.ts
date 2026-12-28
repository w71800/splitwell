import { mount } from '@vue/test-utils'
import { createPinia, setActivePinia } from 'pinia'
import Record from '../Record.vue'


describe('Record.vue', () => {
  beforeEach(() => {
    const pinia = createPinia()
    setActivePinia(pinia)
  })

  it('renders correctly', () => {
    const pinia = createPinia()
    const wrapper = mount(Record, {
      global: {
        plugins: [pinia]
      },
      props: {
        record: {
          id: '1',
          value: 400,
          fullDate: new Date("2024-08-01"),
          participants: [{ id: "1", displayName: 'Alice' }, { id: "2", displayName: 'Bob' }],
          payers: { id: "1", displayName: 'Alice', paid: 400 },
          title: '火鍋聚餐',
          divisions: [{ id: "1", displayName: 'Alice', value: 300 }, { id: "2", displayName: 'Bob', value: 100 }],
          splitor: 'fixed'
        }
      }
    })
    expect(wrapper.text()).toContain('火鍋聚餐')
  })
})

it('spending mode shows the personal share with a local date', () => {
  const pinia = createPinia()
  const wrapper = mount(Record, {
    global: {
      plugins: [pinia],
      stubs: { NuxtLink: true }
    },
    props: {
      mode: 'spending',
      share: 50,
      record: {
        id: '1',
        value: 200,
        currency: 'TWD',
        fullDate: new Date(2026, 2, 15),
        participants: [{ id: '1', displayName: 'Alice', avatar: null }],
        payers: { id: '1', displayName: 'Alice', avatar: null, paid: 200 },
        title: '火鍋聚餐',
        divisions: [{ id: '1', displayName: 'Alice', avatar: null, value: 50 }],
        splitor: 'fixed',
        group: null
      }
    }
  })

  expect(wrapper.text()).toContain('花費')
  expect(wrapper.text()).toContain('NT$50')
  expect(wrapper.text()).toContain('3月')
  expect(wrapper.text()).toContain('15')
  expect(wrapper.text()).not.toContain('應收')
  expect(wrapper.text()).not.toContain('應付')
})

it('computes displayDebt correctly', () => {
  const pinia = createPinia()
  const wrapper = mount(Record, {
    global: {
      plugins: [pinia]
    },
    props: {
      record: {
        id: '1',
        value: 400,
        fullDate: "2024-08-01",
        participants: [{ id: "1", displayName: 'Alice' }, { id: "2", displayName: 'Bob' }, { id: "3", displayName: '威利' }],
        payers: { id: "1", displayName: 'Alice', paid: 400 },
        title: '火鍋聚餐',
        divisions: [{ id: "1", displayName: 'Alice', value: 0 }, { id: "2", displayName: 'Bob', value: 1 }, { id: "3", displayName: '威利', value: 3 }],
        splitor: 'ratio'
      }
    }
  })
  const displayDebt = wrapper.vm.displayDebt
  // 登入者 id 是 1，也是付款人，而且比例分攤是 0，所以淨額是他所付的 400
  expect(displayDebt).toBe(400)
})

it('shows one-decimal shares and payer receivable for a three-way split', () => {
  const pinia = createPinia()
  const wrapper = mount(Record, {
    global: {
      plugins: [pinia],
      stubs: { NuxtLink: true }
    },
    props: {
      record: {
        id: 'split-200',
        value: 200,
        currency: 'TWD',
        fullDate: new Date('2026-03-20'),
        participants: [
          { id: '1', displayName: 'Alice', avatar: null },
          { id: '2', displayName: 'Bob', avatar: null },
          { id: '3', displayName: 'Cara', avatar: null }
        ],
        payers: { id: '1', displayName: 'Alice', avatar: null, paid: 200 },
        title: '午餐',
        divisions: [
          { id: '1', displayName: 'Alice', avatar: null, value: 1 },
          { id: '2', displayName: 'Bob', avatar: null, value: 1 },
          { id: '3', displayName: 'Cara', avatar: null, value: 1 }
        ],
        splitor: 'equal',
        group: null
      }
    }
  })

  expect(wrapper.text()).toContain('Alice 付了 NT$200')
  expect(wrapper.text()).toContain('NT$133.4')
  expect(wrapper.text()).not.toContain('133.333')
  expect(wrapper.vm.displayDebt).toBe(133.4)
})