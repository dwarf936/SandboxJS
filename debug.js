import Sandbox from './build/Sandbox.js';

const sandbox = new Sandbox();

// 测试Object.defineProperty功能
async function testDefineProperty() {
  console.log('Testing Object.defineProperty...');
  
  // 测试用户提供的示例代码
  const testCode1 = "return Object.defineProperty({ a: 1 }, 'a', { value: 2 }).a";
  
  try {
    const compiledFn = sandbox.compile(testCode1, true);
    const result = await compiledFn({}, {}).run();
    console.log(`Test 1 Result: ${result}`);
    console.log(`Test 1 Passed: ${result === 2}`);
  } catch (error) {
    console.log(`Test 1 Failed: ${error.message}`);
  }
  
  // 测试基本功能
  const testCode2 = "const obj = {}; Object.defineProperty(obj, 'name', { value: 'test' }); return obj.name";
  
  try {
    const compiledFn = sandbox.compile(testCode2, true);
    const result = await compiledFn({}, {}).run();
    console.log(`Test 2 Result: ${result}`);
    console.log(`Test 2 Passed: ${result === 'test'}`);
  } catch (error) {
    console.log(`Test 2 Failed: ${error.message}`);
  }
}

testDefineProperty();