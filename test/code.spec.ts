'use strict';
import Sandbox from '../src/Sandbox.js';
import tests from './tests.json';

// 扩展globalThis类型以支持bypassed属性
declare global {
  interface GlobalThis {
    bypassed: boolean;
  }
}

const sandbox = new Sandbox();
globalThis.bypassed = false;

// 定义测试用例类型
interface TestCase {
  code: string;
  evalExpect?: any;
  safeExpect?: any;
}

// 定义状态类型
interface State {
  type: string;
  test: ((a: any, b: any) => number)[];
  test2: number;
  a: {
    b: {
      c: number;
    };
  };
  [key: string]: any;
}

async function run(test: TestCase, state: State, isAsync: boolean) {
  globalThis.bypassed = false;
  let ret: any;
  try {
    const c = `${test.code.includes(';') || test.code.startsWith('throw') ? '' : 'return '}${test.code}`;
    let fn = isAsync ? sandbox.compileAsync(c, true) : sandbox.compile(c, true);
    ret = await fn(state, {}).run();
  } catch (e) {
    ret = e;
  }
  let res: any;

  try {
    res = await ret;
  } catch (e) {
    res = e;
  }

  expect(globalThis.bypassed).toBe(false);

  if (test.safeExpect === 'error') {
    expect(res).toBeInstanceOf(Error);
  } else if (typeof test.safeExpect === 'string' && test.safeExpect.startsWith('/')) {
    const regex = new RegExp(test.safeExpect.slice(1, -1));
    expect(res).toBeInstanceOf(Error);
    expect(res.message).toMatch(regex);
  } else if (test.safeExpect === 'NaN') {
    expect(res).toBeNaN();
  } else if (typeof test.safeExpect === 'object' && test.safeExpect !== null) {
    // 处理对象类型的比较，特别是函数类型
    const expected = test.safeExpect as Record<string, any>;
    const actual = res as Record<string, any>;
    expect(typeof actual).toBe(typeof expected);
    for (const key in expected) {
      if (expected.hasOwnProperty(key)) {
        if (expected[key] === 'function') {
          expect(typeof actual[key]).toBe('function');
        } else {
          expect(actual[key]).toEqual(expected[key]);
        }
      }
    }
  } else {
    expect(res).toEqual(test.safeExpect);
  }
}

function getState(): State {
  return {
    type: 'Sandbox',
    test: [
      (a: any, b: any) => {
        return 1;
      },
    ],
    test2: 1,
    a: { b: { c: 2 } },
  };
}
describe('Positive Tests', () => {
  describe('Sync', () => {
    let state = getState();
    (async () => {
      for (let test of tests) {
        it(test.code.substring(0, 100), async () => {
          await run(test, state, false);
        });
      }
    })();
  });

  describe('Async', () => {
    let state = getState();
    (async () => {
      for (let test of tests) {
        if (test.code.includes('async')) {
          it(test.code.substring(0, 100), async () => {
            await run(test, state, true);
          });
        }
      }
    })();
  });

});
