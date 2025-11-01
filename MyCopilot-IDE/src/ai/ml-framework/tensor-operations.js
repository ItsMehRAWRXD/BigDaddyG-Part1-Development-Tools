/**
 * MyCopilot-IDE Custom ML Framework - Tensor Operations
 * Core mathematical operations for neural networks
 */

class Tensor {
    constructor(data, shape = null) {
        if (Array.isArray(data)) {
            this.data = this.flattenArray(data);
            this.shape = shape || this.calculateShape(data);
        } else if (typeof data === 'number') {
            this.data = [data];
            this.shape = [];
        } else {
            this.data = data;
            this.shape = shape;
        }
        this.size = this.data.length;
    }

    flattenArray(arr) {
        const result = [];
        const flatten = (item) => {
            if (Array.isArray(item)) {
                item.forEach(flatten);
            } else {
                result.push(item);
            }
        };
        flatten(arr);
        return result;
    }

    calculateShape(arr) {
        if (!Array.isArray(arr)) return [];
        const shape = [];
        let current = arr;
        while (Array.isArray(current)) {
            shape.push(current.length);
            current = current[0];
        }
        return shape;
    }

    // Basic tensor operations
    add(other) {
        if (other instanceof Tensor) {
            if (this.shape.length !== other.shape.length) {
                throw new Error('Shape mismatch for addition');
            }
            const result = new Array(this.size);
            for (let i = 0; i < this.size; i++) {
                result[i] = this.data[i] + other.data[i];
            }
            return new Tensor(result, this.shape);
        } else {
            const result = new Array(this.size);
            for (let i = 0; i < this.size; i++) {
                result[i] = this.data[i] + other;
            }
            return new Tensor(result, this.shape);
        }
    }

    subtract(other) {
        if (other instanceof Tensor) {
            if (this.shape.length !== other.shape.length) {
                throw new Error('Shape mismatch for subtraction');
            }
            const result = new Array(this.size);
            for (let i = 0; i < this.size; i++) {
                result[i] = this.data[i] - other.data[i];
            }
            return new Tensor(result, this.shape);
        } else {
            const result = new Array(this.size);
            for (let i = 0; i < this.size; i++) {
                result[i] = this.data[i] - other;
            }
            return new Tensor(result, this.shape);
        }
    }

    multiply(other) {
        if (other instanceof Tensor) {
            if (this.shape.length !== other.shape.length) {
                throw new Error('Shape mismatch for multiplication');
            }
            const result = new Array(this.size);
            for (let i = 0; i < this.size; i++) {
                result[i] = this.data[i] * other.data[i];
            }
            return new Tensor(result, this.shape);
        } else {
            const result = new Array(this.size);
            for (let i = 0; i < this.size; i++) {
                result[i] = this.data[i] * other;
            }
            return new Tensor(result, this.shape);
        }
    }

    divide(other) {
        if (other instanceof Tensor) {
            if (this.shape.length !== other.shape.length) {
                throw new Error('Shape mismatch for division');
            }
            const result = new Array(this.size);
            for (let i = 0; i < this.size; i++) {
                result[i] = this.data[i] / other.data[i];
            }
            return new Tensor(result, this.shape);
        } else {
            const result = new Array(this.size);
            for (let i = 0; i < this.size; i++) {
                result[i] = this.data[i] / other;
            }
            return new Tensor(result, this.shape);
        }
    }

    // Matrix multiplication
    matmul(other) {
        if (this.shape.length !== 2 || other.shape.length !== 2) {
            throw new Error('Matrix multiplication requires 2D tensors');
        }
        if (this.shape[1] !== other.shape[0]) {
            throw new Error('Inner dimensions must match for matrix multiplication');
        }

        const [m, n] = this.shape;
        const [_, p] = other.shape;
        const result = new Array(m * p);

        for (let i = 0; i < m; i++) {
            for (let j = 0; j < p; j++) {
                let sum = 0;
                for (let k = 0; k < n; k++) {
                    sum += this.data[i * n + k] * other.data[k * p + j];
                }
                result[i * p + j] = sum;
            }
        }

        return new Tensor(result, [m, p]);
    }

    // Transpose
    transpose() {
        if (this.shape.length !== 2) {
            throw new Error('Transpose requires 2D tensor');
        }
        const [m, n] = this.shape;
        const result = new Array(m * n);
        
        for (let i = 0; i < m; i++) {
            for (let j = 0; j < n; j++) {
                result[j * m + i] = this.data[i * n + j];
            }
        }
        
        return new Tensor(result, [n, m]);
    }

    // Sum operation
    sum(axis = null) {
        if (axis === null) {
            let sum = 0;
            for (let i = 0; i < this.size; i++) {
                sum += this.data[i];
            }
            return new Tensor(sum);
        }
        // TODO: Implement axis-specific sum
        return this.sum();
    }

    // Mean operation
    mean() {
        return this.sum().divide(this.size);
    }

    // Reshape
    reshape(newShape) {
        const totalElements = newShape.reduce((a, b) => a * b, 1);
        if (totalElements !== this.size) {
            throw new Error('Total elements must match for reshape');
        }
        return new Tensor(this.data, newShape);
    }

    // Get value at index
    get(index) {
        if (typeof index === 'number') {
            return this.data[index];
        }
        // TODO: Implement multi-dimensional indexing
        return this.data[0];
    }

    // Set value at index
    set(index, value) {
        if (typeof index === 'number') {
            this.data[index] = value;
        }
        // TODO: Implement multi-dimensional indexing
        this.data[0] = value;
    }

    // Copy tensor
    copy() {
        return new Tensor([...this.data], [...this.shape]);
    }

    // Convert to array
    toArray() {
        if (this.shape.length === 0) {
            return this.data[0];
        }
        return this.reshapeToArray(this.data, this.shape);
    }

    reshapeToArray(data, shape) {
        if (shape.length === 1) {
            return data;
        }
        const result = [];
        const elementsPerRow = shape.slice(1).reduce((a, b) => a * b, 1);
        for (let i = 0; i < shape[0]; i++) {
            const start = i * elementsPerRow;
            const end = start + elementsPerRow;
            result.push(this.reshapeToArray(data.slice(start, end), shape.slice(1)));
        }
        return result;
    }

    // String representation
    toString() {
        return `Tensor(shape=[${this.shape.join(', ')}], data=[${this.data.slice(0, 10).join(', ')}${this.data.length > 10 ? '...' : ''}])`;
    }
}

// Utility functions for creating tensors
class TensorOps {
    static zeros(shape) {
        const size = shape.reduce((a, b) => a * b, 1);
        return new Tensor(new Array(size).fill(0), shape);
    }

    static ones(shape) {
        const size = shape.reduce((a, b) => a * b, 1);
        return new Tensor(new Array(size).fill(1), shape);
    }

    static random(shape, min = -1, max = 1) {
        const size = shape.reduce((a, b) => a * b, 1);
        const data = new Array(size);
        for (let i = 0; i < size; i++) {
            data[i] = Math.random() * (max - min) + min;
        }
        return new Tensor(data, shape);
    }

    static fromArray(arr) {
        return new Tensor(arr);
    }

    static eye(size) {
        const data = new Array(size * size).fill(0);
        for (let i = 0; i < size; i++) {
            data[i * size + i] = 1;
        }
        return new Tensor(data, [size, size]);
    }
}

module.exports = { Tensor, TensorOps };
