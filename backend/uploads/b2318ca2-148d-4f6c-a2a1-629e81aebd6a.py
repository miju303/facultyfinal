import numpy as np
import math
import csv


def read_data(filename):
    with open(filename, 'r') as csvfile:
        datareader = csv.reader(csvfile, delimiter=',')
        headers = next(datareader)

        metadata = []
        traindata = []

        for name in headers:
            metadata.append(name)

        for row in datareader:
            traindata.append(row)

    return metadata, traindata


class Node:
    def __init__(self, attribute):
        self.attribute = attribute
        self.children = []
        self.answer = ""

    def __str__(self):
        return self.attribute


def subtables(data, col, delete):
    dictionary = {}
    items = np.unique(data[:, col])
    count = np.zeros((items.shape[0], 1), dtype=np.int32)

    for x in range(items.shape[0]):
        for y in range(data.shape[0]):
            if data[y, col] == items[x]:
                count[x] += 1

        dictionary[items[x]] = np.empty(
            (int(count[x]), data.shape[1]), dtype="|S32"
        )

        pos = 0
        for y in range(data.shape[0]):
            if data[y, col] == items[x]:
                dictionary[items[x]][pos] = data[y]
                pos += 1

        if delete:
            dictionary[items[x]] = np.delete(dictionary[items[x]], col, 1)

    return items, dictionary


def entropy(S):
    items = np.unique(S)
    if items.size == 1:
        return 0

    counts = np.zeros((items.shape[0], 1))
    sums = 0

    for x in range(items.shape[0]):
        counts[x] = sum(S == items[x]) / (S.size * 1.0)

    for count in counts:
        sums += -1 * count * math.log(count, 2)

    return sums


def gain_ratio(data, col):
    items, dictionary = subtables(data, col, delete=False)
    total_size = data.shape[0]

    entropies = np.zeros((items.shape[0], 1))
    intrinsic = np.zeros((items.shape[0], 1))

    for x in range(items.shape[0]):
        ratio = dictionary[items[x]].shape[0] / (total_size * 1.0)
        entropies[x] = ratio * entropy(dictionary[items[x]][:, -1])
        intrinsic[x] = ratio * math.log(ratio, 2)

    total_entropy = entropy(data[:, -1])
    iv = -1 * sum(intrinsic)

    for x in range(entropies.shape[0]):
        total_entropy -= entropies[x]

    return total_entropy / iv


def create_node(data, metadata):
    if np.unique(data[:, -1]).shape[0] == 1:
        node = Node("")
        node.answer = np.unique(data[:, -1])[0]
        return node

    gains = np.zeros((data.shape[1] - 1, 1))

    for col in range(data.shape[1] - 1):
        gains[col] = gain_ratio(data, col)

    split = np.argmax(gains)
    node = Node(metadata[split])

    metadata = np.delete(metadata, split, 0)
    items, dictionary = subtables(data, split, delete=True)

    for x in range(items.shape[0]):
        child = create_node(dictionary[items[x]], metadata)
        node.children.append((items[x], child))

    return node


def empty(size):
    return " " * size


def print_tree(node, level):
    if node.answer != "":
        print(empty(level), node.answer)
        return

    print(empty(level), node.attribute)

    for value, n in node.children:
        print(empty(level + 1), value)
        print_tree(n, level + 2)


# -------- MAIN --------
metadata, traindata = read_data(
    r"C:\Users\mijua\OneDrive\Documents\ML_LAB\data.csv"
)

data = np.array(traindata)
node = create_node(data, metadata)
print_tree(node, 0)
